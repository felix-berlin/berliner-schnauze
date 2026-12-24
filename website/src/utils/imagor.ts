import { IMAGOR_HOST, IMAGOR_SECRET } from "astro:env/server";
import { createHmac } from "node:crypto";

const SIGNER_TRUNCATE = 40;

interface ImagorTransform {
  width: number;
  height: number;
  format?: string;
  quality?: number;
  filters?: string[];
  /** false: no mode segment, Imagor crops to the exact size (around `smart` or a `focal()` filter). */
  mode?: "fit-in" | false;
  smart?: boolean;
}

export function buildImagorPath(
  upstreamUrl: string,
  { width, height, format, quality, filters = [], mode = "fit-in", smart = false }: ImagorTransform,
): string {
  const targetFormat = format ?? "webp";
  const targetQuality = quality ?? 80;
  const filterSuffix = filters.length > 0 ? `:${filters.join(":")}` : "";

  const smartPrefix = smart ? "/smart" : "";

  const modePrefix = mode ? `${mode}/` : "";

  return `${modePrefix}${width}x${height}${smartPrefix}/filters:format(${targetFormat}):quality(${targetQuality})${filterSuffix}/${encodeURIComponent(upstreamUrl)}`;
}

/**
 * Imagor `focal()` filter from a focal point in percent (Payload's focalX/focalY). Capped below 1: Imagor reads a
 * whole number as pixels, so 100% would become pixel 1.
 */
export const focalFilter = (xPercent: number, yPercent: number): string =>
  `focal(${Math.min(xPercent / 100, 0.999)},${Math.min(yPercent / 100, 0.999)})`;

export function signImagorPath(path: string): string {
  const hash = createHmac("sha256", IMAGOR_SECRET)
    .update(path)
    .digest("base64url")
    .slice(0, SIGNER_TRUNCATE);
  return `${IMAGOR_HOST}/${hash}/${path}`;
}
