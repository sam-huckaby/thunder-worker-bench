import {
  echoRequestFixture,
  healthResponse,
  itemFixture,
  transformRequestFixture,
  transformResponseFixture
} from "@bench/benchmark-contract";
import { describe, expect, it } from "vitest";
import { handleRequest } from "../src/index.js";

describe("js worker contract", () => {
  it("serves /health", async () => {
    const response = await handleRequest(new Request("https://example.com/health"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(healthResponse);
  });

  it("serves /hello", async () => {
    const response = await handleRequest(new Request("https://example.com/hello"));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(await response.text()).toBe("hello world");
  });

  it("parses path and query params", async () => {
    const response = await handleRequest(new Request("https://example.com/items/123?expand=true"));
    expect(await response.json()).toEqual(itemFixture);
  });

  it("echoes JSON", async () => {
    const response = await handleRequest(
      new Request("https://example.com/echo-json", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(echoRequestFixture)
      })
    );
    expect(await response.json()).toEqual(echoRequestFixture);
  });

  it("transforms JSON", async () => {
    const response = await handleRequest(
      new Request("https://example.com/transform-json", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(transformRequestFixture)
      })
    );
    expect(await response.json()).toEqual(transformResponseFixture);
  });

  it("reads request headers", async () => {
    const response = await handleRequest(
      new Request("https://example.com/headers-check", {
        headers: { "x-demo": "bench" }
      })
    );
    expect(await response.json()).toEqual({ xDemo: "bench" });
  });
});
