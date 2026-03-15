import type { ScenarioKey } from "@bench/benchmark-contract";
import type { RequestMeasurement } from "./http.js";
import type { SummaryStats } from "./stats.js";

export interface ImplementationRunReport {
  readonly implementation: "Thunder" | "JS";
  readonly stats: SummaryStats;
  readonly roundMeasurements: readonly RequestMeasurement[][];
  readonly errors: readonly string[];
  readonly totalIssuedRequests: number;
  readonly measuredElapsedMs: number;
  readonly stoppedEarly: boolean;
}

export interface ScenarioRunReport {
  readonly key: ScenarioKey;
  readonly title: string;
  readonly purpose: string;
  readonly routePath: string;
  readonly results: readonly ImplementationRunReport[];
}
