const MAX_JSON_BODY_BYTES = 4_096;

export async function readJsonBody(request) {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/json") {
    return { ok: false, status: 400, message: "Expected a JSON request." };
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_JSON_BODY_BYTES) {
    return { ok: false, status: 413, message: "Request body is too large." };
  }

  if (!request.body) {
    return { ok: false, status: 400, message: "Invalid request body." };
  }

  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    size += value.byteLength;
    if (size > MAX_JSON_BODY_BYTES) {
      await reader.cancel();
      return { ok: false, status: 413, message: "Request body is too large." };
    }

    chunks.push(value);
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return { ok: false, status: 400, message: "Invalid request body." };
  }

  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { ok: false, status: 400, message: "Invalid request body." };
    }
    throw error;
  }
}

export function hasTrustedOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const expected =
      process.env.APP_ORIGIN ??
      (process.env.NODE_ENV === "production" ? undefined : new URL(request.url).origin);
    if (!expected) return false;

    const expectedOrigin = new URL(expected).origin;
    const requestOrigin = new URL(origin);
    return requestOrigin.origin === expectedOrigin && origin === requestOrigin.origin;
  } catch {
    return false;
  }
}
