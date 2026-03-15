# thunder-worker-bench

`thunder-worker-bench` is a reproducible monorepo for comparing equivalent Cloudflare Workers implemented with Thunder and with hand-written TypeScript.

The repo answers one question: what measurable latency or behavioral overhead does Thunder introduce relative to a plain Worker implementing the same contract?

## What is in scope

- one Thunder worker built in Thunder's generated-app style
- one hand-written TypeScript Worker with explicit routing and no framework
- one shared HTTP contract and fixture package
- one shared parity test suite that treats both workers as black boxes
- one independent benchmark runner that only talks over HTTP
- versioned results and report templates for repeatable benchmark runs

## Fairness principles

- Both workers expose the same endpoints, statuses, bodies, and relevant headers.
- No external network I/O is used in benchmark routes.
- The JS worker is intentionally minimal and does not use a router framework.
- The Thunder worker keeps `worker/entry.ml` thin and uses Thunder naturally through `app/routes.ml` and `app/middleware.ml`.
- Benchmarking only counts once parity passes.
- Every report records both the benchmark repo commit and the pinned Thunder commit.

## Architecture

- `apps/thunder-worker` is a real Thunder app scaffolded with `thunder new`, then pinned to a vendored Thunder framework commit for reproducibility.
- `apps/js-worker` is the control implementation using a single `fetch()` handler and explicit route matching.
- `packages/benchmark-contract` defines the shared route contract, fixtures, and scenario metadata used by tests and the runner.
- `packages/shared-test-suite` runs parity checks against deployed or local HTTP endpoints.
- `apps/bench-runner` executes timed HTTP scenarios and writes JSON plus Markdown reports into `results/`.

## Repo structure

```text
apps/
  bench-runner/
  js-worker/
  thunder-worker/
docs/
packages/
  benchmark-contract/
  shared-load-shapes/
  shared-test-suite/
results/
scripts/
```

## Prerequisites

- Node.js 22+
- `corepack` enabled so `pnpm` is available
- Cloudflare credentials for deploys: `CLOUDFLARE_API_TOKEN`
- Wrangler account configuration for each worker
- OCaml toolchain for Thunder: `opam`, `dune`, `wasm_of_ocaml-compiler`, plus Thunder CLI prerequisites

If `pnpm` is not already available globally, run `corepack enable` once.

If Wrangler later complains about blocked native build scripts under pnpm, run `pnpm approve-builds` and allow the prompted packages.

## First commands

```bash
pnpm install
pnpm build
pnpm test
```

## Local workflow

Install workspace dependencies:

```bash
pnpm install
```

Build everything that can build without deployment credentials:

```bash
pnpm build
```

Run tests:

```bash
pnpm test
```

Run local parity by starting both workers under Wrangler and hitting them over HTTP:

```bash
bash scripts/run-local-parity.sh
```

That script builds the Thunder worker first, starts local `wrangler dev` servers for both workers, then runs the shared HTTP parity suite.

## Deploy flow

Set Cloudflare credentials first:

```bash
export CLOUDFLARE_API_TOKEN="<token>"
export CLOUDFLARE_ACCOUNT_ID="<account-id>"
```

Deploy both workers:

```bash
pnpm deploy
```

The deploy script:

- deploys `apps/js-worker` with Wrangler
- builds and deploys `apps/thunder-worker` through Thunder's Dune targets
- requires `CONFIRM_PROD_DEPLOY=1` for the Thunder production deploy target

## Benchmark flow

1. Verify parity locally or against deployed URLs.
2. Run the benchmark runner against deployed Worker URLs.
3. Inspect JSON and Markdown reports in `results/YYYY-MM-DD/<timestamp>/`.

Example:

```bash
THUNDER_BASE_URL="https://thunder-bench.example.workers.dev" \
JS_BASE_URL="https://js-bench.example.workers.dev" \
MAX_REQUESTS_TOTAL=50000 \
pnpm bench
```

Or call the runner directly:

```bash
pnpm --filter @bench/bench-runner bench -- \
  --thunder-url "https://thunder-bench.example.workers.dev" \
  --js-url "https://js-bench.example.workers.dev" \
  --scenario all \
  --rounds 5 \
  --duration 20 \
  --warmup 5 \
  --concurrency 16 \
  --max-requests-total 50000
```

The runner enforces the request cap across warmup and measured requests for both workers combined.

## Interpreting results

- `p50` shows typical latency.
- `p95` and `p99` show tail behavior under load.
- `rps` shows aggregate throughput during measured windows.
- Error counts are tracked separately from latency stats.
- Compare scenario-by-scenario rather than relying on one aggregate number.

For methodology and caveats, read `docs/benchmark-methodology.md`, `docs/reporting-template.md`, and `docs/threats-to-validity.md`.

## Thunder reproducibility

- The Thunder worker vendors the Thunder framework at the commit recorded in `apps/thunder-worker/thunder-version.json`.
- Reports read that file and include the pinned commit automatically.
- If you change the vendored framework, update the lock file and rerun parity before collecting benchmark data.
