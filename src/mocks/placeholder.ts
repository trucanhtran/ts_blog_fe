// Inline SVG "photos" for mock mode: no external image host is needed.

import { placeholderTones } from "@/theme/tokens";

const SHADES = ["#D9D4CF", "#E8CDD5", "#CDD3DA", "#E2D9D2", "#D1CCC7"] as const;

export const placeholderImageUrl = (width: number, height: number, seed: number): string => {
  const i = Math.abs(seed) % placeholderTones.length;
  const s = Math.min(width, height) * 0.12;
  const cx = width / 2;
  const cy = height / 2;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${placeholderTones[i]}"/><stop offset="1" stop-color="${SHADES[i]}"/>` +
    `</linearGradient></defs>` +
    `<rect width="100%" height="100%" fill="url(#g)"/>` +
    `<g fill="none" stroke="#A8A29E" stroke-width="${s * 0.08}" stroke-linejoin="round">` +
    `<rect x="${cx - s}" y="${cy - s}" width="${s * 2}" height="${s * 2}" rx="${s * 0.25}"/>` +
    `<circle cx="${cx - s * 0.4}" cy="${cy - s * 0.4}" r="${s * 0.15}"/>` +
    `<polyline points="${cx + s},${cy + s * 0.3} ${cx + s * 0.3},${cy - s * 0.3} ${cx - s},${cy + s}"/>` +
    `</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};
