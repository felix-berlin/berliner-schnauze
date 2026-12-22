const DAY = 86_400;
// Coarse on purpose (start page lists): weeks for 7-29 days, nothing below a day.
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 7 * DAY],
  ["day", DAY],
];
const format = new Intl.RelativeTimeFormat("de");

/** German relative time, e.g. „vor 2 Tagen“, „vor 1 Woche“; below a day „heute“. */
export function relativeTime(date: Date, now: Date = new Date()): string {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const unit = UNITS.find(([, size]) => Math.abs(seconds) >= size);
  return unit ? format.format(Math.round(seconds / unit[1]), unit[0]) : "heute";
}
