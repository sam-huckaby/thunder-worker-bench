# js-worker

This is the control implementation for the benchmark.

- It uses a direct `fetch()` handler.
- It performs explicit method and path matching.
- It avoids router frameworks and helper abstractions that would turn it into a second framework.

## Commands

- `pnpm --filter @bench/js-worker build`
- `pnpm --filter @bench/js-worker dev`
- `pnpm --filter @bench/js-worker deploy`
