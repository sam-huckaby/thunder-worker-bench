import {
  headersCheckResponseFixture,
  healthResponse,
  transformResponseFixture,
  type RouteKey
} from "@bench/benchmark-contract";
import { jsonResponse, textResponse } from "../lib/http.js";

export function handleHealth(): Response {
  return jsonResponse(healthResponse);
}

export function handleHello(): Response {
  return textResponse("hello world");
}

export function handleItemDetail(id: string, expand: boolean): Response {
  return jsonResponse({ id, expand });
}

export function handleEchoJson(body: unknown): Response {
  return jsonResponse(body);
}

export function handleTransformJson(body: { name: string; items: string[] }): Response {
  return jsonResponse({
    name: body.name.toUpperCase(),
    itemCount: body.items.length,
    joined: body.items.join(",")
  });
}

export function handleHeadersCheck(xDemo: string | null): Response {
  return jsonResponse({
    ...headersCheckResponseFixture,
    xDemo: xDemo ?? ""
  });
}

export const supportedRouteKeys: readonly RouteKey[] = [
  "health",
  "hello",
  "itemDetail",
  "echoJson",
  "transformJson",
  "headersCheck"
] as const;
