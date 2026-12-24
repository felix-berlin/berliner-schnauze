import type { SupportPage } from "payload-app";

import { sizedImage } from "@services/payload.ts";
import { global } from "@services/payload/site.ts";
import {
  PROJECT_START,
  SUPPORT_AMOUNTS,
  SUPPORT_FAQS,
  SUPPORT_TEXTS,
  type SupportTextKey,
} from "payload-app/support-page";

const supportPage = global("support-page", 1);

interface SupportImage {
  height: number;
  url: string;
  width: number;
}

export interface SupportContent {
  amounts: { amount: number; name: string; preselected: boolean }[];
  costs: { amount: number; label: string }[];
  costsAsOf: string | undefined;
  faqs: { answer: string; question: string }[];
  landscape: SupportImage | undefined;
  portrait: SupportImage | undefined;
  projectStart: string;
  texts: Record<SupportTextKey, string>;
}

/** The global with the SPEC default for every empty field; costs and images stay empty when not maintained. */
export const toSupportContent = (data: Partial<SupportPage>): SupportContent => ({
  amounts: data.amounts?.length
    ? data.amounts.map(({ amount, name, preselected }) => ({
        amount,
        name,
        preselected: Boolean(preselected),
      }))
    : SUPPORT_AMOUNTS,
  costs: (data.costs ?? []).map(({ amount, label }) => ({ amount, label })),
  costsAsOf: data.costsAsOf ?? undefined,
  faqs: data.faqs?.length
    ? data.faqs.map(({ answer, question }) => ({ answer, question }))
    : SUPPORT_FAQS,
  landscape: sizedImage(data.imageLandscape),
  portrait: sizedImage(data.imagePortrait),
  projectStart: data.projectStart ?? PROJECT_START,
  texts: Object.fromEntries(
    (Object.keys(SUPPORT_TEXTS) as SupportTextKey[]).map((key) => [
      key,
      data[key]?.trim() || SUPPORT_TEXTS[key],
    ]),
  ) as Record<SupportTextKey, string>,
});

export const fetchSupportContent = async (): Promise<SupportContent> =>
  toSupportContent(await supportPage());
