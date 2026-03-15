# thunder-worker

This Worker is the Thunder implementation used in the benchmark.

It stays close to Thunder's intended app structure:

- `app/routes.ml` defines the benchmark contract
- `app/middleware.ml` applies app-wide middleware behavior
- `worker/entry.ml` is a thin export wrapper

## Reproducibility

- Thunder is vendored under `vendor/thunder-framework`
- the pinned commit is recorded in `thunder-version.json`
- benchmark reports read that commit automatically

## Commands

- `pnpm --dir apps/thunder-worker build`
- `pnpm --dir apps/thunder-worker test`
- `pnpm --dir apps/thunder-worker preview`
- `CONFIRM_PROD_DEPLOY=1 pnpm --dir apps/thunder-worker deploy`

`build` compiles the Wasm-backed runtime artifacts through Thunder's Dune flow without requiring Cloudflare credentials.
