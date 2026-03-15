# Benchmark Methodology

## What this benchmark compares

This benchmark compares two Cloudflare Workers that implement the same HTTP contract:

- a Thunder Worker built in Thunder's normal generated-app structure
- a plain TypeScript Worker implemented by hand with direct `fetch()` routing

The point is not to compare developer experience. The point is to compare runtime behavior and overhead at the Worker boundary.

## What is intentionally held constant

- route paths and HTTP methods
- status codes
- request and response body shapes
- relevant response headers, especially content type
- no external services or network calls inside handlers
- equivalent per-route logic in both implementations

Keeping the contract identical makes the benchmark black-box fair. The only meaningful variable should be the implementation strategy.

## Why the routes avoid external I/O

External I/O would dominate latency and hide framework overhead. Version 1 routes only exercise:

- trivial text responses
- path and query parsing
- buffered JSON parsing and serialization
- small in-memory transforms
- header access

These routes keep the benchmark focused on Worker dispatch, framework boundary cost, and request handling behavior.

## Why parity matters before benchmarking

If two implementations do different work, any latency comparison is invalid. The parity suite validates every route over HTTP and checks:

- status code
- body content
- JSON shape and values
- relevant headers
- output equivalence between Thunder and JS

Benchmark results should be treated as untrustworthy until parity passes.

## Metrics recorded

- total requests
- successful requests
- failed requests
- min latency
- average latency
- p50 latency
- p95 latency
- p99 latency
- max latency
- requests per second

Latency is measured end-to-end from the benchmark runner's perspective. That means the numbers include network effects in addition to application overhead, which is why repeated rounds and careful interpretation matter.

## Why multiple rounds are required

Cloudflare Worker performance can vary because of warmup, isolate reuse, regional routing, and temporary platform noise. Running multiple rounds helps separate consistent differences from one-off variance.

Use at least:

- a warmup phase before measurement
- multiple measured rounds per scenario
- the same settings for both targets

Tail latency often moves more than median latency, so record both.

## Scenario design

- `trivial`: `GET /hello` to expose minimal per-request overhead
- `route-parsing`: `GET /items/:id?expand=true` to compare path and query handling
- `json-echo`: `POST /echo-json` to compare parse and serialize cost
- `json-transform`: `POST /transform-json` to compare framework overhead plus small business logic
- `header-handling`: `GET /headers-check` to compare header lookup and context handling

## Reading conclusions responsibly

Treat the benchmark as evidence for this contract on this platform under these settings. Do not overgeneralize to:

- database-heavy apps
- cache-heavy apps
- streaming workloads
- very large request bodies
- different Cloudflare plans or account settings

Every final report should also include the threats-to-validity checklist from `docs/threats-to-validity.md`.
