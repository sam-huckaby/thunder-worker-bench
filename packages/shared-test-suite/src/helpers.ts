import { benchmarkRoutes, snapshotResponse, type BenchmarkRouteDefinition, type ResponseSnapshot } from "@bench/benchmark-contract";

export interface TargetPair {
  readonly thunderBaseUrl: string;
  readonly jsBaseUrl: string;
}

export async function fetchRouteSnapshot(
  baseUrl: string,
  route: BenchmarkRouteDefinition
): Promise<ResponseSnapshot> {
  const response = await fetch(new URL(route.path, withTrailingSlash(baseUrl)), {
    method: route.method,
    headers: route.headers,
    body: route.body
  });
  return snapshotResponse(response);
}

export function resolveParityTargets(): TargetPair | null {
  const thunderBaseUrl = process.env.PARITY_THUNDER_BASE_URL;
  const jsBaseUrl = process.env.PARITY_JS_BASE_URL;
  if (!thunderBaseUrl || !jsBaseUrl) {
    return null;
  }

  return { thunderBaseUrl, jsBaseUrl };
}

export function withTrailingSlash(baseUrl: string): string {
  return baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
}

export { benchmarkRoutes };
