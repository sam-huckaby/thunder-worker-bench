import { benchmarkRouteMap, scenarioDefinitions, type BenchmarkRouteDefinition, type ScenarioDefinition, type ScenarioKey } from "@bench/benchmark-contract";
import { smokeProfile } from "@bench/shared-load-shapes";

export interface ResolvedScenario extends ScenarioDefinition {
  readonly route: BenchmarkRouteDefinition;
}

export interface RunnerSettings {
  readonly concurrency: number;
  readonly durationSeconds: number;
  readonly warmupSeconds: number;
  readonly rounds: number;
}

export const defaultRunnerSettings: RunnerSettings = {
  concurrency: smokeProfile.concurrency,
  durationSeconds: smokeProfile.durationSeconds,
  warmupSeconds: smokeProfile.warmupSeconds,
  rounds: 3
};

export function resolveScenarios(input: string): ResolvedScenario[] {
  const selectedKeys: ScenarioKey[] =
    input === "all"
      ? scenarioDefinitions.map((scenario) => scenario.key)
      : input
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean) as ScenarioKey[];

  return scenarioDefinitions
    .filter((scenario) => selectedKeys.includes(scenario.key))
    .map((scenario) => ({
      ...scenario,
      route: benchmarkRouteMap[scenario.routeKey]
    }));
}
