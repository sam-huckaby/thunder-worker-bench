export type HttpMethod = "GET" | "POST";

export type RouteKey =
  | "health"
  | "hello"
  | "itemDetail"
  | "echoJson"
  | "transformJson"
  | "headersCheck";

export type ScenarioKey =
  | "trivial"
  | "route-parsing"
  | "json-echo"
  | "json-transform"
  | "header-handling";

export interface RouteFixture {
  readonly method: HttpMethod;
  readonly path: string;
  readonly headers?: Record<string, string>;
  readonly body?: string;
  readonly expectedStatus: number;
  readonly expectedContentType: "application/json" | "text/plain";
  readonly expectedBodyText: string;
}

export interface BenchmarkRouteDefinition extends RouteFixture {
  readonly key: RouteKey;
  readonly description: string;
}

export interface ScenarioDefinition {
  readonly key: ScenarioKey;
  readonly routeKey: RouteKey;
  readonly title: string;
  readonly purpose: string;
}

export interface ResponseSnapshot {
  readonly status: number;
  readonly contentType: string;
  readonly bodyText: string;
  readonly json: unknown | null;
}
