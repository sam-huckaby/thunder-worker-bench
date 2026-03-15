# Threats to Validity

Benchmark results from Cloudflare Workers are useful, but they are easy to misread if you ignore platform variance and implementation details.

## Network variance

The benchmark runner measures end-to-end HTTP latency. Temporary internet congestion, DNS behavior, TLS setup, and local machine load can influence results. Use multiple rounds and compare broad patterns, not one isolated run.

## Regional edge effects

Cloudflare may route different requests to different edges or isolates. If the runner location changes, the numbers can change too. Try to keep the runner location stable when comparing runs over time.

## Warm vs less-warm isolates

Worker isolates may be warm, newly created, or somewhere in between. Warmup phases reduce this distortion, but do not remove it completely. Tail latency often reflects these effects more strongly than median latency.

## Implementation mismatch

The benchmark only stays fair if both workers do the same work. Even small mismatches matter:

- an extra header in one implementation
- stricter JSON validation in one implementation
- different response encodings
- different error handling paths

That is why parity is required before benchmark runs are considered valid.

## Hidden work in one app

Thunder has framework-level routing, middleware, typed request handling, and a JSON ABI boundary between the Worker host and the Wasm-backed runtime. The JS worker intentionally avoids abstractions so it can act as a control. If either app picks up extra behavior over time, the benchmark must be reevaluated.

## Changing Thunder versions

Thunder is still pre-1.0 and may change behavior or performance between commits. Every result must record the exact Thunder commit SHA. Do not compare reports across Thunder versions without calling out that version change explicitly.

## Cloudflare plan and configuration differences

Different accounts, plans, compatibility flags, observability settings, and worker names can influence behavior. Keep Wrangler configuration aligned where practical and record any differences in the report.

## Benchmark contract bias

This contract is intentionally small and CPU-light. It is a good fit for measuring dispatch and serialization overhead, but it does not represent every production workload. Use it as one benchmark, not the only benchmark.
