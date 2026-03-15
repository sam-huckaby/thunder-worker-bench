import assert from "node:assert/strict";
import type { BenchmarkRouteDefinition, ResponseSnapshot } from "./types.js";

export function parseJsonOrNull(text: string): unknown | null {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

export async function snapshotResponse(response: Response): Promise<ResponseSnapshot> {
  const bodyText = await response.text();
  const contentType = response.headers.get("content-type") ?? "";
  return {
    status: response.status,
    contentType,
    bodyText,
    json: contentType.includes("application/json") ? parseJsonOrNull(bodyText) : null
  };
}

export function assertMatchesContract(
  route: BenchmarkRouteDefinition,
  snapshot: ResponseSnapshot,
  implementationName: string
): void {
  assert.equal(
    snapshot.status,
    route.expectedStatus,
    `${implementationName} returned unexpected status for ${route.path}`
  );
  assert.match(
    snapshot.contentType,
    new RegExp(route.expectedContentType.replace("/", "\\/")),
    `${implementationName} returned unexpected content-type for ${route.path}`
  );
  assert.equal(
    snapshot.bodyText,
    route.expectedBodyText,
    `${implementationName} returned unexpected body for ${route.path}`
  );
}

export function assertParityEquivalent(
  route: BenchmarkRouteDefinition,
  left: ResponseSnapshot,
  right: ResponseSnapshot,
  leftName: string,
  rightName: string
): void {
  assert.equal(left.status, right.status, `${route.path} status mismatch between ${leftName} and ${rightName}`);
  assert.equal(left.bodyText, right.bodyText, `${route.path} body mismatch between ${leftName} and ${rightName}`);
  assert.equal(
    normalizeContentType(left.contentType),
    normalizeContentType(right.contentType),
    `${route.path} content-type mismatch between ${leftName} and ${rightName}`
  );
}

function normalizeContentType(contentType: string): string {
  return contentType.split(";")[0]?.trim().toLowerCase() ?? "";
}
