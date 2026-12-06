import { RELATION_LABEL, RELATION_ORDER, relationKey } from "@lib/wordNetwork.ts";

// TODO(v23): "redewendung" has no colour of its own in the SPEC; it shares the "verwandt" line colour (_line-map.scss).
type LineType = (typeof RELATION_ORDER)[number];

export type Station = { credit?: string; name: string; translation?: string; url?: string };
export type Line = { label: string; stations: Station[]; type: LineType };

type Entry = {
  contributor?: { name?: string };
  label: string;
  relation?: string | undefined;
  translation?: string;
  url?: string;
};

const byName = (a: Station, b: Station): number =>
  a.name.localeCompare(b.name, "de", { sensitivity: "base" }) || a.name.localeCompare(b.name, "de");

/**
 * The lines of the Linienplan (v23 SPEC §E): one line per relation in `RELATION_ORDER` (an unknown relation counts as
 * "verwandt"), empty lines left out, stations alphabetical without case, an exact repeat (same name and link) once.
 */
export const buildLines = (related: readonly Entry[]): Line[] =>
  RELATION_ORDER.flatMap((type) => {
    const seen = new Set<string>();
    const stations = related
      .filter((r) => relationKey(r.relation) === type)
      .flatMap((r): Station[] => {
        const key = `${r.label}\u0000${r.url ?? ""}`;
        if (seen.has(key)) return [];
        seen.add(key);
        return [
          Object.assign(
            { name: r.label },
            r.translation ? { translation: r.translation } : {},
            r.url ? { url: r.url } : {},
            // The public credit of a contributed entry stays visible (privacy policy names it).
            r.contributor
              ? { credit: `vorjeschlagen von ${r.contributor.name ?? "aus der Community"}` }
              : {},
          ),
        ];
      })
      .toSorted(byName);
    return stations.length ? [{ label: RELATION_LABEL[type], stations, type }] : [];
  });
