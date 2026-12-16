import { describe, expect, it } from "vitest";
import { clusterPins } from "@/lib/map-cluster";
import type { Pin } from "@/lib/types";

function pin(id: number, lat: number, lng: number): Pin {
  return { id, lat, lng, price: 8_500_000, listing_type: "sale", status: "active", is_demo: true };
}

describe("map clustering", () => {
  it("keeps a small set as individual pins", () => {
    const pins = [pin(1, 19.07, 72.87), pin(2, 19.2, 72.95)];
    expect(clusterPins(pins, 12).every((c) => c.kind === "pin")).toBe(true);
  });

  it("groups a city into one bubble when zoomed out to India", () => {
    const pins = Array.from({ length: 40 }, (_, i) => pin(i, 19.05 + (i % 8) * 0.01, 72.82 + (i % 5) * 0.01));
    const clusters = clusterPins(pins, 5);
    expect(clusters).toHaveLength(1);
    expect(clusters[0].kind).toBe("cluster");
    if (clusters[0].kind === "cluster") expect(clusters[0].count).toBe(40);
  });

  it("caps marker count when hundreds of pins are on screen", () => {
    const pins = Array.from({ length: 400 }, (_, i) => pin(i, 18 + (i % 20) * 0.08, 72 + Math.floor(i / 20) * 0.08));
    expect(clusterPins(pins, 8).length).toBeLessThanOrEqual(80);
  });

  it("splits a neighbourhood into price pins once zoomed in", () => {
    const pins = [pin(1, 19.07, 72.87), pin(2, 19.09, 72.9), pin(3, 19.11, 72.93)];
    const clusters = clusterPins(pins, 16);
    expect(clusters.filter((c) => c.kind === "pin")).toHaveLength(3);
  });
});
