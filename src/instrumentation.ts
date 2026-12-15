import type { Instrumentation } from "next";

import { reportServerError } from "@/lib/monitoring";

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { registerNodeMonitoring } = await import("./instrumentation-node");
    registerNodeMonitoring();
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  reportServerError(error, {
    scope: "request",
    path: request.path,
    method: request.method,
    routerKind: context.routerKind,
    routePath: context.routePath,
    routeType: context.routeType,
  });
};
