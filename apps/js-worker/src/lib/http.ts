export function textResponse(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/plain; charset=utf-8"
    }
  });
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8"
    }
  });
}

export function notFound(): Response {
  return textResponse("not found", 404);
}

export async function readJsonBody<T>(request: Request): Promise<T> {
  return (await request.json()) as T;
}
