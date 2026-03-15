import { readJsonBody, notFound } from "./lib/http.js";
import {
  handleEchoJson,
  handleHeadersCheck,
  handleHealth,
  handleHello,
  handleItemDetail,
  handleTransformJson
} from "./routes/handlers.js";

export async function handleRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const { pathname, searchParams } = url;

  if (request.method === "GET" && pathname === "/health") {
    return handleHealth();
  }

  if (request.method === "GET" && pathname === "/hello") {
    return handleHello();
  }

  if (request.method === "GET" && pathname.startsWith("/items/")) {
    const id = pathname.slice("/items/".length);
    return handleItemDetail(id, searchParams.get("expand") === "true");
  }

  if (request.method === "POST" && pathname === "/echo-json") {
    const body = await readJsonBody<unknown>(request);
    return handleEchoJson(body);
  }

  if (request.method === "POST" && pathname === "/transform-json") {
    const body = await readJsonBody<{ name: string; items: string[] }>(request);
    return handleTransformJson(body);
  }

  if (request.method === "GET" && pathname === "/headers-check") {
    return handleHeadersCheck(request.headers.get("x-demo"));
  }

  return notFound();
}

export default {
  fetch(request: Request): Promise<Response> {
    return handleRequest(request);
  }
};
