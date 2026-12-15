/**
 * Provider-neutral server monitoring hook.
 *
 * Production deployments should ship structured `error` events from stdout /
 * stderr to their monitoring provider (or replace `reportServerError` with the
 * provider SDK). Request headers, cookies, form bodies, and secrets are never
 * included in the event payload.
 */

const MAX_MESSAGE_LENGTH = 1_000;

const SECRET_PATTERNS: Array<[RegExp, string]> = [
  [/postgres(?:ql)?:\/\/[^\s"']+/gi, "[redacted-database-url]"],
  [/(password|secret|token|authorization)=([^\s&"']+)/gi, "$1=[redacted]"],
];

export interface ErrorContext {
  scope: string;
  path?: string;
  method?: string;
  routerKind?: string;
  routePath?: string;
  routeType?: string;
}

export interface ErrorEvent {
  level: "error";
  timestamp: string;
  scope: string;
  name: string;
  message: string;
  digest?: string;
  path?: string;
  method?: string;
  routerKind?: string;
  routePath?: string;
  routeType?: string;
}

function sanitizeMessage(message: string): string {
  return SECRET_PATTERNS.reduce(
    (value, [pattern, replacement]) => value.replace(pattern, replacement),
    message,
  ).slice(0, MAX_MESSAGE_LENGTH);
}

function errorDigest(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return undefined;
  }

  const digest = (error as { digest?: unknown }).digest;
  return typeof digest === "string" ? digest : undefined;
}

export function buildErrorEvent(
  error: unknown,
  context: ErrorContext,
): ErrorEvent {
  const name = error instanceof Error ? error.name : "UnknownError";
  const rawMessage =
    error instanceof Error ? error.message : "An unknown server error occurred.";
  const digest = errorDigest(error);

  return {
    level: "error",
    timestamp: new Date().toISOString(),
    scope: context.scope,
    name,
    message: sanitizeMessage(rawMessage),
    ...(digest ? { digest } : {}),
    ...(context.path ? { path: context.path } : {}),
    ...(context.method ? { method: context.method } : {}),
    ...(context.routerKind ? { routerKind: context.routerKind } : {}),
    ...(context.routePath ? { routePath: context.routePath } : {}),
    ...(context.routeType ? { routeType: context.routeType } : {}),
  };
}

/**
 * Emits one machine-readable line per error. Hosting platforms and log drains
 * can ingest this without a provider-specific dependency.
 */
export function reportServerError(
  error: unknown,
  context: ErrorContext,
): void {
  const event = buildErrorEvent(error, context);
  console.error(`[monitoring] ${JSON.stringify(event)}`);
}
