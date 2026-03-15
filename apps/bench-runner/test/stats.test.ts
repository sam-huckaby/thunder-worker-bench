import { describe, expect, it } from "vitest";
import { summarizeMeasurements } from "../src/stats.js";

describe("summarizeMeasurements", () => {
  it("computes request counts and percentiles", () => {
    const summary = summarizeMeasurements(
      [
        { ok: true, latencyMs: 10, status: 200, error: null },
        { ok: true, latencyMs: 20, status: 200, error: null },
        { ok: false, latencyMs: 30, status: 500, error: "boom" }
      ],
      1000
    );

    expect(summary.totalRequests).toBe(3);
    expect(summary.successfulRequests).toBe(2);
    expect(summary.failedRequests).toBe(1);
    expect(summary.p50LatencyMs).toBe(20);
    expect(summary.p95LatencyMs).toBe(30);
    expect(summary.requestsPerSecond).toBe(3);
  });
});
