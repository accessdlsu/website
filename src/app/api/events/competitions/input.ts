export function error(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function input(request: Request): Promise<Record<string, unknown>> {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
      request.headers.get("sec-fetch-site") === "cross-site") return {};
  const body = await request.json().catch(() => null);
  return body && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : {};
}

export function field(value: unknown, max: number) {
  return typeof value === "string" && value.length <= max && !value.includes("\0")
    ? value.trim() : "";
}

export function positive(value: unknown) {
  return typeof value === "string" && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))
    ? Number(value) : 0;
}
