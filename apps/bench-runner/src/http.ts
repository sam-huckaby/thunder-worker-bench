import type { BenchmarkRouteDefinition } from "@bench/benchmark-contract";

export interface RequestMeasurement {
  readonly ok: boolean;
  readonly latencyMs: number;
  readonly status: number | null;
  readonly error: string | null;
}

export interface RoundExecutionOptions {
  readonly baseUrl: string;
  readonly route: BenchmarkRouteDefinition;
  readonly concurrency: number;
  readonly durationMs: number;
  readonly warmupMs: number;
  readonly budget?: RequestBudget;
  readonly maxMeasuredRequests?: number;
}

export interface RequestBudget {
  maxRequests: number;
  issuedRequests: number;
}

export interface RoundExecutionResult {
  readonly measurements: RequestMeasurement[];
  readonly measuredElapsedMs: number;
  readonly totalIssuedRequests: number;
  readonly budgetExhausted: boolean;
  readonly targetReached: boolean;
}

export async function executeMeasuredRound(
  options: RoundExecutionOptions,
): Promise<RoundExecutionResult> {
  const warmup = await executePhase(options, options.warmupMs, false);
  if (warmup.budgetExhausted) {
    return {
      measurements: [],
      measuredElapsedMs: 0,
      totalIssuedRequests: warmup.totalIssuedRequests,
      budgetExhausted: true,
      targetReached: false,
    };
  }

  const measured = await executePhase(options, options.durationMs, true);
  return {
    measurements: measured.measurements,
    measuredElapsedMs: measured.elapsedMs,
    totalIssuedRequests:
      warmup.totalIssuedRequests + measured.totalIssuedRequests,
    budgetExhausted: measured.budgetExhausted,
    targetReached: measured.targetReached,
  };
}

async function executePhase(
  options: RoundExecutionOptions,
  phaseDurationMs: number,
  collectMeasurements: boolean,
): Promise<{
  measurements: RequestMeasurement[];
  elapsedMs: number;
  totalIssuedRequests: number;
  budgetExhausted: boolean;
  targetReached: boolean;
}> {
  if (phaseDurationMs <= 0) {
    return {
      measurements: [],
      elapsedMs: 0,
      totalIssuedRequests: 0,
      budgetExhausted: false,
      targetReached: false,
    };
  }

  const startedAt = performance.now();
  const deadline = performance.now() + phaseDurationMs;
  const measurements: RequestMeasurement[] = [];
  let totalIssuedRequests = 0;
  let budgetExhausted = false;
  let targetReached = false;

  await Promise.all(
    Array.from({ length: options.concurrency }, async () => {
      while (performance.now() < deadline) {
        if (
          collectMeasurements &&
          options.maxMeasuredRequests !== undefined &&
          measurements.length >= options.maxMeasuredRequests
        ) {
          targetReached = true;
          break;
        }

        if (!claimRequest(options.budget)) {
          budgetExhausted = true;
          break;
        }

        totalIssuedRequests += 1;
        const measurement = await issueRequest(options.baseUrl, options.route);
        if (collectMeasurements) {
          measurements.push(measurement);
        }
      }
    }),
  );

  return {
    measurements,
    elapsedMs: performance.now() - startedAt,
    totalIssuedRequests,
    budgetExhausted,
    targetReached,
  };
}

function claimRequest(budget: RequestBudget | undefined): boolean {
  if (!budget) {
    return true;
  }

  if (budget.issuedRequests >= budget.maxRequests) {
    return false;
  }

  budget.issuedRequests += 1;
  return true;
}

async function issueRequest(
  baseUrl: string,
  route: BenchmarkRouteDefinition,
): Promise<RequestMeasurement> {
  const startedAt = performance.now();
  try {
    const response = await fetch(
      new URL(route.path, withTrailingSlash(baseUrl)),
      {
        method: route.method,
        headers: route.headers,
        body: route.body,
      },
    );
    await response.arrayBuffer();
    const latencyMs = performance.now() - startedAt;
    return {
      ok: response.status === route.expectedStatus,
      latencyMs,
      status: response.status,
      error:
        response.status === route.expectedStatus
          ? null
          : `Unexpected status ${response.status}`,
    };
  } catch (error) {
    return {
      ok: false,
      latencyMs: performance.now() - startedAt,
      status: null,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function withTrailingSlash(baseUrl: string): string {
  return baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
}
