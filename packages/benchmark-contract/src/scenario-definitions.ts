import type { ScenarioDefinition } from "./types.js";

export const scenarioDefinitions: readonly ScenarioDefinition[] = [
  {
    key: "trivial",
    routeKey: "hello",
    title: "Scenario A: trivial",
    purpose: "Expose minimal framework overhead with a plain text route."
  },
  {
    key: "route-parsing",
    routeKey: "itemDetail",
    title: "Scenario B: route parsing",
    purpose: "Compare path parameter and query parsing cost."
  },
  {
    key: "json-echo",
    routeKey: "echoJson",
    title: "Scenario C: JSON echo",
    purpose: "Compare buffered JSON parse and serialize overhead."
  },
  {
    key: "json-transform",
    routeKey: "transformJson",
    title: "Scenario D: JSON transform",
    purpose: "Compare small application logic plus framework overhead."
  },
  {
    key: "header-handling",
    routeKey: "headersCheck",
    title: "Scenario E: header handling",
    purpose: "Compare header lookup and response serialization behavior."
  }
] as const;
