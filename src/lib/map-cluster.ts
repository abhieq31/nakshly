import type { Pin } from "./types";

export type Cluster =
  | { kind: "pin"; pin: Pin }
  | { kind: "cluster"; key: string; lat: number; lng: number; count: number; pins: Pin[] };

/** Grid cell in degrees. About `px` screen pixels at Web Mercator zoom. */
export function cellDegrees(zoom: number, px = 48) {
  const z = Math.max(0, Math.min(22, zoom));
  return (px * 360) / (256 * 2 ** z);
}

function bucket(pins: Pin[], cell: number) {
  const groups = new Map<string, Pin[]>();
  for (const p of pins) {
    const key = `${Math.floor(p.lng / cell)}:${Math.floor(p.lat / cell)}`;
    const arr = groups.get(key);
    if (arr) arr.push(p);
    else groups.set(key, [p]);
  }
  return groups;
}

/**
 * Collapse nearby pins into count bubbles so a city or country view stays a
 * handful of markers. Zooming in splits them back into price pins.
 */
export function clusterPins(pins: Pin[], zoom: number, maxMarkers = 80): Cluster[] {
  if (!pins.length) return [];
  let cell = cellDegrees(zoom);
  let groups = bucket(pins, cell);
  while (groups.size > maxMarkers && cell < 40) {
    cell *= 1.7;
    groups = bucket(pins, cell);
  }
  const out: Cluster[] = [];
  for (const [key, list] of groups) {
    if (list.length === 1) out.push({ kind: "pin", pin: list[0] });
    else {
      out.push({
        kind: "cluster",
        key,
        lat: list.reduce((s, p) => s + p.lat, 0) / list.length,
        lng: list.reduce((s, p) => s + p.lng, 0) / list.length,
        count: list.length,
        pins: list,
      });
    }
  }
  return out;
}
