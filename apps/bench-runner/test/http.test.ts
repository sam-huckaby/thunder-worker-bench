import { afterEach, describe, expect, it, vi } from "vitest";
import { executeMeasuredRound } from "../src/http.js";

describe("executeMeasuredRound", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stops issuing requests when the shared budget is exhausted", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response("hello world", {
          status: 200,
          headers: { "content-type": "text/plain; charset=utf-8" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await executeMeasuredRound({
      baseUrl: "https://example.com",
      route: {
        key: "hello",
        description: "Trivial text response",
        method: "GET",
        path: "/hello",
        expectedStatus: 200,
        expectedContentType: "text/plain",
        expectedBodyText: "hello world",
      },
      concurrency: 4,
      warmupMs: 0,
      durationMs: 50,
      budget: { maxRequests: 3, issuedRequests: 0 },
    });

    expect(result.totalIssuedRequests).toBe(3);
    expect(result.measurements).toHaveLength(3);
    expect(result.budgetExhausted).toBe(true);
  });
});
