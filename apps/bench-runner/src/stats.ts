import type { RequestMeasurement } from "./http.js";

export interface SummaryStats {
  readonly totalRequests: number;
  readonly successfulRequests: number;
  readonly failedRequests: number;
  readonly minLatencyMs: number;
  readonly maxLatencyMs: number;
  readonly averageLatencyMs: number;
  readonly p50LatencyMs: number;
  readonly p95LatencyMs: number;
  readonly p99LatencyMs: number;
  readonly requestsPerSecond: number;
}

export function summarizeMeasurements(
  measurements: readonly RequestMeasurement[],
  measuredDurationMs: number
): SummaryStats {
  const latencies = measurements.map((measurement) => measurement.latencyMs).sort((a, b) => a - b);
  const totalRequests = measurements.length;
  const successfulRequests = measurements.filter((measurement) => measurement.ok).length;
  const failedRequests = totalRequests - successfulRequests;
  const totalLatency = latencies.reduce((sum, value) => sum + value, 0);

  return {
    totalRequests,
    successfulRequests,
    failedRequests,
    minLatencyMs: latencies[0] ?? 0,
    maxLatencyMs: latencies.at(-1) ?? 0,
    averageLatencyMs: totalRequests === 0 ? 0 : totalLatency / totalRequests,
    p50LatencyMs: percentile(latencies, 0.5),
    p95LatencyMs: percentile(latencies, 0.95),
    p99LatencyMs: percentile(latencies, 0.99),
    requestsPerSecond: measuredDurationMs <= 0 ? 0 : totalRequests / (measuredDurationMs / 1000)
  };
}

function percentile(sortedValues: readonly number[], fraction: number): number {
  if (sortedValues.length === 0) {
    return 0;
  }

  const index = Math.min(sortedValues.length - 1, Math.max(0, Math.ceil(sortedValues.length * fraction) - 1));
  return sortedValues[index] ?? 0;
}
