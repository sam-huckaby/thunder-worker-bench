import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import type { BenchmarkRouteDefinition } from "@bench/benchmark-contract";
import { executeMeasuredRound, type RequestBudget } from "./http.js";
import { renderMarkdownReport } from "./reporters/markdown.js";
import { renderJsonReport } from "./reporters/json.js";
import { defaultRunnerSettings, resolveScenarios } from "./scenarios.js";
import { summarizeMeasurements } from "./stats.js";
import type { ImplementationRunReport, ScenarioRunReport } from "./types.js";

interface CliOptions {
  thunderUrl: string;
  jsUrl: string;
  scenario: string;
  concurrency: number;
  durationSeconds: number;
  warmupSeconds: number;
  rounds: number;
  outputDir?: string;
  parityVerified: boolean;
  maxRequestsTotal?: number;
  targetRequestsPerImplementationScenario?: number;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const repoRoot = resolveRepoRoot();
  const scenarios = resolveScenarios(options.scenario);
  const requestBudget =
    options.maxRequestsTotal === undefined
      ? undefined
      : ({
          maxRequests: options.maxRequestsTotal,
          issuedRequests: 0,
        } satisfies RequestBudget);
  if (scenarios.length === 0) {
    throw new Error(`No scenarios matched ${options.scenario}`);
  }

  const scenarioReports: ScenarioRunReport[] = [];
  for (const scenario of scenarios) {
    const thunder = await runImplementation(
      "Thunder",
      options.thunderUrl,
      scenario.route,
      options,
      requestBudget,
    );
    const js = await runImplementation(
      "JS",
      options.jsUrl,
      scenario.route,
      options,
      requestBudget,
    );
    scenarioReports.push({
      key: scenario.key,
      title: scenario.title,
      purpose: scenario.purpose,
      routePath: scenario.route.path,
      results: [thunder, js],
    });
  }

  const benchmarkDate = new Date().toISOString();
  const report = {
    benchmarkDate,
    benchmarkRepoCommit: resolveGitCommit(repoRoot),
    thunderCommit: resolveThunderCommit(repoRoot),
    thunderBaseUrl: options.thunderUrl,
    jsBaseUrl: options.jsUrl,
    settings: {
      concurrency: options.concurrency,
      durationSeconds: options.durationSeconds,
      warmupSeconds: options.warmupSeconds,
      rounds: options.rounds,
      maxRequestsTotal: options.maxRequestsTotal ?? null,
      actualRequestsIssued: requestBudget?.issuedRequests ?? null,
      targetRequestsPerImplementationScenario:
        options.targetRequestsPerImplementationScenario ?? null,
    },
    parityVerified: options.parityVerified,
    scenarios: scenarioReports,
  };

  printConsoleSummary(report.scenarios);

  const outputDir = await createOutputDir(
    options.outputDir,
    benchmarkDate,
    repoRoot,
  );
  await writeFile(
    path.join(outputDir, "report.json"),
    renderJsonReport(report),
    "utf8",
  );
  await writeFile(
    path.join(outputDir, "report.md"),
    renderMarkdownReport(report),
    "utf8",
  );

  console.log(`Results written to ${outputDir}`);
}

async function runImplementation(
  implementation: "Thunder" | "JS",
  baseUrl: string,
  route: BenchmarkRouteDefinition,
  options: CliOptions,
  requestBudget?: RequestBudget,
): Promise<ImplementationRunReport> {
  const roundMeasurements: Awaited<
    ReturnType<typeof executeMeasuredRound>
  >["measurements"][] = [];
  const errors: string[] = [];
  let totalIssuedRequests = 0;
  let measuredElapsedMs = 0;
  let stoppedEarly = false;
  let measuredRequestsCompleted = 0;

  for (let round = 0; round < options.rounds; round += 1) {
    if (
      requestBudget &&
      requestBudget.issuedRequests >= requestBudget.maxRequests
    ) {
      stoppedEarly = true;
      break;
    }

    const remainingTargetRequests =
      options.targetRequestsPerImplementationScenario === undefined
        ? undefined
        : options.targetRequestsPerImplementationScenario -
          measuredRequestsCompleted;

    if (remainingTargetRequests !== undefined && remainingTargetRequests <= 0) {
      break;
    }

    console.log(
      `[${implementation}] round ${round + 1}/${options.rounds} -> ${route.method} ${route.path}`,
    );
    const roundResult = await executeMeasuredRound({
      baseUrl,
      route,
      concurrency: options.concurrency,
      durationMs: options.durationSeconds * 1000,
      warmupMs: options.warmupSeconds * 1000,
      budget: requestBudget,
      maxMeasuredRequests: remainingTargetRequests,
    });
    roundMeasurements.push(roundResult.measurements);
    totalIssuedRequests += roundResult.totalIssuedRequests;
    measuredElapsedMs += roundResult.measuredElapsedMs;
    measuredRequestsCompleted += roundResult.measurements.length;
    errors.push(
      ...roundResult.measurements
        .filter((measurement) => !measurement.ok && measurement.error)
        .map((measurement) => measurement.error as string),
    );

    if (roundResult.budgetExhausted) {
      stoppedEarly = true;
      break;
    }
  }

  const flattened = roundMeasurements.flat();
  return {
    implementation,
    stats: summarizeMeasurements(flattened, measuredElapsedMs),
    roundMeasurements,
    errors,
    totalIssuedRequests,
    measuredElapsedMs,
    stoppedEarly,
  };
}

function parseArgs(argv: string[]): CliOptions {
  const values = new Map<string, string>();
  for (let index = 0; index < argv.length; index += 1) {
    const current = argv[index];
    if (!current?.startsWith("--")) {
      continue;
    }

    const key = current.slice(2);
    const next = argv[index + 1];
    if (next && !next.startsWith("--")) {
      values.set(key, next);
      index += 1;
    } else {
      values.set(key, "true");
    }
  }

  const thunderUrl = values.get("thunder-url") ?? process.env.THUNDER_BASE_URL;
  const jsUrl = values.get("js-url") ?? process.env.JS_BASE_URL;

  if (!thunderUrl || !jsUrl) {
    throw new Error(
      "Provide --thunder-url and --js-url or set THUNDER_BASE_URL and JS_BASE_URL.",
    );
  }

  return {
    thunderUrl,
    jsUrl,
    scenario: values.get("scenario") ?? "all",
    concurrency: Number(
      values.get("concurrency") ?? defaultRunnerSettings.concurrency,
    ),
    durationSeconds: Number(
      values.get("duration") ?? defaultRunnerSettings.durationSeconds,
    ),
    warmupSeconds: Number(
      values.get("warmup") ?? defaultRunnerSettings.warmupSeconds,
    ),
    rounds: Number(values.get("rounds") ?? defaultRunnerSettings.rounds),
    outputDir: values.get("output-dir"),
    parityVerified: (values.get("parity-verified") ?? "false") === "true",
    maxRequestsTotal: values.has("max-requests-total")
      ? Number(values.get("max-requests-total"))
      : undefined,
    targetRequestsPerImplementationScenario: values.has(
      "target-requests-per-implementation-scenario",
    )
      ? Number(values.get("target-requests-per-implementation-scenario"))
      : undefined,
  };
}

async function createOutputDir(
  explicitOutputDir: string | undefined,
  benchmarkDate: string,
  repoRoot: string,
): Promise<string> {
  if (explicitOutputDir) {
    await mkdir(explicitOutputDir, { recursive: true });
    return explicitOutputDir;
  }

  const day = benchmarkDate.slice(0, 10);
  const stamp = benchmarkDate.replace(/[:.]/g, "-");
  const outputDir = path.resolve(repoRoot, "results", day, stamp);
  await mkdir(outputDir, { recursive: true });
  return outputDir;
}

function resolveThunderCommit(repoRoot: string): string {
  const lockPath = path.resolve(
    repoRoot,
    "apps/thunder-worker/thunder-version.json",
  );
  const parsed = JSON.parse(readFileSync(lockPath, "utf8")) as {
    commit: string;
  };
  return parsed.commit;
}

function resolveGitCommit(cwd: string): string {
  try {
    return execSync("git rev-parse HEAD", {
      cwd,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
  } catch {
    return "uncommitted";
  }
}

function resolveRepoRoot(): string {
  return path.resolve(new URL("../../../../../../", import.meta.url).pathname);
}

function printConsoleSummary(scenarios: readonly ScenarioRunReport[]): void {
  for (const scenario of scenarios) {
    console.log(`\n${scenario.title}`);
    for (const result of scenario.results) {
      console.log(
        `${result.implementation}: total=${result.stats.totalRequests} issued=${result.totalIssuedRequests} ok=${result.stats.successfulRequests} fail=${result.stats.failedRequests} p50=${result.stats.p50LatencyMs.toFixed(2)}ms p95=${result.stats.p95LatencyMs.toFixed(2)}ms rps=${result.stats.requestsPerSecond.toFixed(2)}${result.stoppedEarly ? " capped" : ""}`,
      );
    }
  }
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
