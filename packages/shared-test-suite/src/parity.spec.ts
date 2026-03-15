import { assertMatchesContract, assertParityEquivalent } from "@bench/benchmark-contract";
import { describe, it } from "vitest";
import { benchmarkRoutes, fetchRouteSnapshot, resolveParityTargets } from "./helpers.js";

const targets = resolveParityTargets();

describe.skipIf(!targets)("HTTP parity suite", () => {
  for (const route of benchmarkRoutes) {
    it(`matches contract for ${route.method} ${route.path}`, async () => {
      const [thunderSnapshot, jsSnapshot] = await Promise.all([
        fetchRouteSnapshot(targets!.thunderBaseUrl, route),
        fetchRouteSnapshot(targets!.jsBaseUrl, route)
      ]);

      assertMatchesContract(route, thunderSnapshot, "Thunder");
      assertMatchesContract(route, jsSnapshot, "JS");
      assertParityEquivalent(route, thunderSnapshot, jsSnapshot, "Thunder", "JS");
    });
  }
});

if (!targets) {
  describe("HTTP parity suite prerequisites", () => {
    it("skips when PARITY_THUNDER_BASE_URL and PARITY_JS_BASE_URL are unset", () => {
      // Intentionally empty. The skipped suite above is the actual parity suite.
    });
  });
}
