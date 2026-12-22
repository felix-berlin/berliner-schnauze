/** Pure rules of /unterstuetzen (docs/design/unterstuetzen-v1/SPEC.md D, E, F, I). */
import type { FundingPlatform } from "@services/payload/site.ts";

import { hostOf } from "@lib/wordBook.ts";

export const isPaypal = (link: string): boolean => hostOf(link) === "paypal.me";

/** The big button: the platform marked in the CMS, else PayPal. */
export const mainPlatform = (platforms: FundingPlatform[]): FundingPlatform | undefined =>
  platforms.find((p) => p.primary) ?? platforms.find((p) => isPaypal(p.link));

/** Amount and currency appended: without `EUR`, PayPal takes the account's default currency. */
export const paypalHref = (link: string, amount?: number): string => {
  if (!amount) return link;
  // Into the path: a query or hash of the CMS link stays behind the amount.
  const url = new URL(link);
  url.pathname = `${url.pathname.replace(/\/+$/, "")}/${amount}EUR`;
  return url.href;
};

/** Started months from `start` up to and including the month of `now`. */
export const startedMonths = (start: string, now: Date): number => {
  const from = new Date(start);
  return Math.max(
    0,
    (now.getUTCFullYear() - from.getUTCFullYear()) * 12 +
      now.getUTCMonth() -
      from.getUTCMonth() +
      1,
  );
};

export const monthlyCosts = (costs: { amount: number }[]): number =>
  costs.reduce((sum, { amount }) => sum + amount, 0);

/** Projection to date, rounded to 10 €. */
export const projectedCosts = (costs: { amount: number }[], months: number): number =>
  Math.round((monthlyCosts(costs) * months) / 10) * 10;

export const formatDate = (iso: string, options: Intl.DateTimeFormatOptions): string =>
  new Date(iso).toLocaleDateString("de-DE", { timeZone: "UTC", ...options });

/** „ seit Oktober 2022“; nothing without a date or with one before 2022. */
export const sinceSuffix = (since: string | undefined): string =>
  since && Date.parse(since) >= Date.parse("2022-01-01")
    ? ` seit ${formatDate(since, { month: "long", year: "numeric" })}`
    : "";

export const euro = (value: number): string =>
  value.toLocaleString("de-DE", { maximumFractionDigits: 2, minimumFractionDigits: 2 });

/** Groups of four for reading; `0x` stands on its own. The groups joined are the address again. */
export const addressGroups = (address: string): string[] => {
  const prefix = address.startsWith("0x") ? "0x" : "";
  const rest = address.slice(prefix.length).match(/.{1,4}/g) ?? [];
  return prefix ? [prefix, ...rest] : rest;
};
