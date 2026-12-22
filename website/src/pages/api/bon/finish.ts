import type { FinishResult } from "@services/bonGameApi.ts";
import type { APIRoute } from "astro";

import {
  bonIdentityOf,
  bonVisitor,
  findGame,
  gamesOf,
  MAX_BATCHES,
  withGameLock,
} from "@services/bonGame.ts";
import { aroundOf, invalidateRanking, loadRanking } from "@services/bonRanking.ts";
import { getPayloadClient } from "@services/payload.ts";
import { visitorId } from "@services/payload/comments.ts";
import { reply } from "@utils/apiReply.ts";
import { finishSchema } from "@utils/bonSchema.ts";
import { logRouteError } from "@utils/logError.ts";
import { ANONYM, NAME_REPORT_LIMIT } from "payload-app/bon-names";
import { plausibleTiming, verifyRun } from "payload-app/bon-rules";

const INVALID = { error: "Ungültiges Spiel" };
const DONE = { error: "Dett Spiel is schon jewertet." };

/** The stored run with the place the week's leaderboard shows: the identity's best game, among players. */
async function ranked(run: ReturnType<typeof verifyRun> & object, identity: string) {
  // The result is stored; a failed rank lookup must not hide it.
  const week = await loadRanking("week").catch((error: unknown) => {
    logRouteError("bon rank lookup", error);
    return undefined;
  });
  const index = week?.findIndex((e) => e.identity === identity) ?? -1;
  const mine = week?.[index];
  return reply(
    {
      ...run,
      // The neighbours for "Hier stehste", so the result needs no leaderboard call.
      around: mine && aroundOf(week!, index),
      rank: mine?.rank,
      totalPlayers: mine && week!.length,
    } satisfies FinishResult,
    200,
  );
}

export const POST: APIRoute = async ({ cookies, request }) => {
  // A client with blocked cookies plays, but never ranks.
  const cookie = visitorId(cookies, false);
  if (!cookie) return reply({ error: "Ohne Cookie jibt's keen Ranking." }, 400);
  const input = finishSchema.safeParse(await request.json().catch(() => undefined));
  if (!input.success) return reply({ error: "Ungültige Eingabe" }, 400);
  const { playerName: sentName, token } = input.data;

  // Payload's update({ where }) finds, then updates per doc, so its status condition alone is no lock; the game lock (shared with next/answer) is.
  return withGameLock(
    token,
    () => reply(DONE, 409),
    async () => {
      try {
        const payload = await getPayloadClient();
        const game = await findGame(payload, token, bonVisitor(cookie));
        if (!game) return reply({ error: "Spiel nich jefunden." }, 404);
        const playerId =
          game.player == null
            ? undefined
            : typeof game.player === "object"
              ? game.player.id
              : game.player;
        // A repeat (the first reply was lost) gets the stored result again and changes nothing.
        if (game.status === "finished") {
          const { bestStreak, correctAnswers, score, totalAnswered } = game;
          return ranked(
            {
              bestStreak: bestStreak!,
              correctAnswers: correctAnswers!,
              score: score!,
              totalAnswered: totalAnswered!,
            },
            bonIdentityOf(playerId, game.visitor),
          );
        }

        // A code player's name lives on the player, so a game on another device cannot bring back an old name.
        // Race: a rename that lands after this read leaves this one game with the old name.
        let lookupFailed = false;
        const storedName =
          playerId === undefined
            ? undefined
            : await payload
                .find({
                  collection: "bon-players",
                  depth: 0,
                  limit: 1,
                  select: { name: true },
                  where: { id: { equals: playerId } },
                })
                .then((r) => r.docs[0]?.name || undefined)
                .catch((error: unknown) => {
                  logRouteError("bon player name lookup", error);
                  lookupFailed = true;
                  return undefined;
                });
        let playerName = storedName ?? sentName;
        // A name hidden after reports on an earlier game must not come back with fresh reports (as in the rename).
        if (playerName && playerName !== ANONYM) {
          const norm = (v: string | null | undefined) => (v ?? "").trim().toLowerCase();
          const { docs: earlier } = await payload.find({
            collection: "bon-games",
            depth: 0,
            pagination: false,
            select: { nameHidden: true, nameReports: true, playerName: true },
            where: {
              and: [
                gamesOf({ playerId, visitor: game.visitor }),
                { status: { equals: "finished" } },
              ],
            },
          });
          if (
            earlier.some(
              (g) =>
                (g.nameHidden || (g.nameReports ?? 0) >= NAME_REPORT_LIMIT) &&
                norm(g.playerName) === norm(playerName),
            )
          )
            playerName = ANONYM;
        }

        const { batches, cards } = game;
        const now = Date.now();
        const guesses = cards.map((c) => c.answer).filter((a): a is boolean => a !== undefined);
        const rejected = (reason: string) => {
          console.warn("[bon] finish rejected:", reason, { answers: guesses.length, id: game.id });
          return reply(INVALID, 400);
        };
        // A run that answered every card of the last batch ends there, short of the last life.
        const result = verifyRun(
          cards.map((c) => c.isReal),
          guesses,
          batches.length === MAX_BATCHES,
        );
        if (!result) return rejected("run does not end at the last life or the last card");
        if (batches.length === 0 || !plausibleTiming(batches, guesses.length, now))
          return rejected("implausible timing");

        // Still conditional on "playing", so a finish after a completed one changes nothing.
        const {
          docs,
          errors: [firstError],
        } = await payload.update({
          collection: "bon-games",
          data: {
            ...result,
            finishedAt: new Date(now).toISOString(),
            playerName,
            status: "finished",
          },
          depth: 0,
          where: { id: { equals: game.id }, status: { equals: "playing" } },
        });
        if (firstError) throw new Error(`update failed: ${firstError.message}`);
        if (docs.length === 0) return reply(DONE, 409);
        invalidateRanking();

        // The name follows the player's latest game; a failure must not hide the stored result.
        // A game without a name, or a failed lookup, must not replace a name the player already chose.
        if (playerId !== undefined && !lookupFailed && !storedName && playerName !== ANONYM)
          await payload
            .update({
              collection: "bon-players",
              data: { name: playerName },
              depth: 0,
              id: playerId,
            })
            .catch((error: unknown) => logRouteError("bon player name update", error));

        return ranked(result, bonIdentityOf(playerId, game.visitor));
      } catch (error) {
        logRouteError("bon finish", error);
        return reply({ error: "Dett Ergebnis konnte nich jespeichert werden." }, 502);
      }
    },
  );
};
