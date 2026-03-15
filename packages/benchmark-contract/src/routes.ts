import {
  echoRequestFixture,
  headersCheckResponseFixture,
  healthResponse,
  itemFixture,
  transformRequestFixture,
  transformResponseFixture
} from "./fixtures.js";
import type { BenchmarkRouteDefinition, RouteKey } from "./types.js";

export const benchmarkRoutes: readonly BenchmarkRouteDefinition[] = [
  {
    key: "health",
    description: "Health check JSON response",
    method: "GET",
    path: "/health",
    expectedStatus: 200,
    expectedContentType: "application/json",
    expectedBodyText: JSON.stringify(healthResponse)
  },
  {
    key: "hello",
    description: "Trivial text response",
    method: "GET",
    path: "/hello",
    expectedStatus: 200,
    expectedContentType: "text/plain",
    expectedBodyText: "hello world"
  },
  {
    key: "itemDetail",
    description: "Path and query parsing route",
    method: "GET",
    path: "/items/123?expand=true",
    expectedStatus: 200,
    expectedContentType: "application/json",
    expectedBodyText: JSON.stringify(itemFixture)
  },
  {
    key: "echoJson",
    description: "Echo JSON request body",
    method: "POST",
    path: "/echo-json",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(echoRequestFixture),
    expectedStatus: 200,
    expectedContentType: "application/json",
    expectedBodyText: JSON.stringify(echoRequestFixture)
  },
  {
    key: "transformJson",
    description: "Transform JSON payload",
    method: "POST",
    path: "/transform-json",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(transformRequestFixture),
    expectedStatus: 200,
    expectedContentType: "application/json",
    expectedBodyText: JSON.stringify(transformResponseFixture)
  },
  {
    key: "headersCheck",
    description: "Read request header and mirror it",
    method: "GET",
    path: "/headers-check",
    headers: { "x-demo": "bench" },
    expectedStatus: 200,
    expectedContentType: "application/json",
    expectedBodyText: JSON.stringify(headersCheckResponseFixture)
  }
] as const;

export const benchmarkRouteMap: Readonly<Record<RouteKey, BenchmarkRouteDefinition>> =
  Object.fromEntries(benchmarkRoutes.map((route) => [route.key, route])) as Readonly<
    Record<RouteKey, BenchmarkRouteDefinition>
  >;
