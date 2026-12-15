import { z } from "zod";

import { reportServerError } from "@/lib/monitoring";

export const DEFAULT_JSON_BODY_LIMIT_BYTES = 32 * 1024;

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiSuccessOptions {
  status?: number;
  meta?: Record<string, unknown>;
  headers?: HeadersInit;
}

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

function buildHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra);

  for (const [name, value] of Object.entries(NO_STORE_HEADERS)) {
    if (!headers.has(name)) {
      headers.set(name, value);
    }
  }

  return headers;
}

export function apiSuccess<T>(
  data: T,
  options: ApiSuccessOptions = {},
): Response {
  return Response.json(
    {
      success: true,
      data,
      ...(options.meta ? { meta: options.meta } : {}),
    },
    {
      status: options.status ?? 200,
      headers: buildHeaders(options.headers),
    },
  );
}

export function apiError(
  code: string,
  message: string,
  status: number,
  details?: ApiErrorDetail[],
  headers?: HeadersInit,
): Response {
  return Response.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details && details.length > 0 ? { details } : {}),
      },
    },
    {
      status,
      headers: buildHeaders(headers),
    },
  );
}

/**
 * Converts Zod issues into safe, client-facing field errors. Messages come
 * from our own schemas and never include database or stack details.
 */
export function zodErrorDetails(error: z.ZodError): ApiErrorDetail[] {
  return error.issues.map((issue) => {
    const field = issue.path.join(".");

    return {
      ...(field ? { field } : {}),
      message: issue.message,
    };
  });
}

export function logServerError(scope: string, error: unknown): void {
  reportServerError(error, { scope });
}

export type JsonBodyResult =
  | { ok: true; value: unknown }
  | { ok: false; reason: "too_large" | "invalid_json" };

/**
 * Reads a JSON request body while enforcing a hard byte limit. Reading from
 * the stream (rather than buffering `request.text()` first) prevents an
 * oversized or missing Content-Length header from exhausting server memory.
 */
export async function readJsonBody(
  request: Request,
  maxBytes: number = DEFAULT_JSON_BODY_LIMIT_BYTES,
): Promise<JsonBodyResult> {
  const declaredLength = request.headers.get("content-length");

  if (declaredLength !== null) {
    const parsedLength = Number(declaredLength);

    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return { ok: false, reason: "too_large" };
    }
  }

  if (!request.body) {
    return { ok: false, reason: "invalid_json" };
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = "";

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      received += value.byteLength;

      if (received > maxBytes) {
        await reader.cancel();
        return { ok: false, reason: "too_large" };
      }

      text += decoder.decode(value, { stream: true });
    }

    text += decoder.decode();
  } catch {
    return { ok: false, reason: "invalid_json" };
  }

  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, reason: "invalid_json" };
  }
}

/**
 * Best-effort client address extraction behind a trusted reverse proxy.
 * Deployments must ensure the proxy overwrites these headers rather than
 * forwarding client-supplied values.
 */
export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");

  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);

  return "unknown";
}
