import type { ScenarioRunReport } from "../types.js";

export function renderMarkdownReport(report: {
  readonly benchmarkDate: string;
  readonly benchmarkRepoCommit: string;
  readonly thunderCommit: string;
  readonly thunderBaseUrl: string;
  readonly jsBaseUrl: string;
  readonly settings: {
    readonly concurrency: number;
    readonly durationSeconds: number;
    readonly warmupSeconds: number;
    readonly rounds: number;
    readonly maxRequestsTotal: number | null;
    readonly actualRequestsIssued: number | null;
    readonly targetRequestsPerImplementationScenario: number | null;
  };
  readonly parityVerified: boolean;
  readonly scenarios: readonly ScenarioRunReport[];
}): string {
  const lines = [
    "# Benchmark Report",
    "",
    "## Metadata",
    "",
    `- Date: ${report.benchmarkDate}`,
    `- Benchmark repo commit: ${report.benchmarkRepoCommit}`,
    `- Thunder commit: ${report.thunderCommit}`,
    `- Thunder target: ${report.thunderBaseUrl}`,
    `- JS target: ${report.jsBaseUrl}`,
    `- Parity verified before run: ${report.parityVerified ? "yes" : "no"}`,
    "",
    "## Settings",
    "",
    `- Concurrency: ${report.settings.concurrency}`,
    `- Duration per round: ${report.settings.durationSeconds}s`,
    `- Warmup per round: ${report.settings.warmupSeconds}s`,
    `- Rounds: ${report.settings.rounds}`,
    `- Target requests per implementation/scenario: ${report.settings.targetRequestsPerImplementationScenario ?? "time-based only"}`,
    `- Max requests total: ${report.settings.maxRequestsTotal ?? "unbounded"}`,
    `- Actual requests issued: ${report.settings.actualRequestsIssued ?? "unknown"}`,
    "",
  ];

  for (const scenario of report.scenarios) {
    lines.push(`## ${scenario.title}`);
    lines.push("");
    lines.push(`- Purpose: ${scenario.purpose}`);
    lines.push("");
    lines.push(
      "| Impl | Total | Issued | Success | Fail | RPS | Avg ms | P50 ms | P95 ms | P99 ms | Max ms | Notes |",
    );
    lines.push(
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    );
    for (const result of scenario.results) {
      lines.push(
        `| ${result.implementation} | ${result.stats.totalRequests} | ${result.totalIssuedRequests} | ${result.stats.successfulRequests} | ${result.stats.failedRequests} | ${format(result.stats.requestsPerSecond)} | ${format(result.stats.averageLatencyMs)} | ${format(result.stats.p50LatencyMs)} | ${format(result.stats.p95LatencyMs)} | ${format(result.stats.p99LatencyMs)} | ${format(result.stats.maxLatencyMs)} | ${result.stoppedEarly ? "request cap reached" : ""} |`,
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}

function format(value: number): string {
  return value.toFixed(2);
}
