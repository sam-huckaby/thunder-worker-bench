# bench-runner

This package runs black-box HTTP benchmarks against the deployed Thunder and JS workers.

It does not import implementation internals. It only sends HTTP requests that come from the shared benchmark contract.

## Example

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

`--max-requests-total` caps all requests issued by the runner across Thunder and JS combined, including warmup traffic.
