import { reportServerError } from "@/lib/monitoring";

export function registerNodeMonitoring(): void {
  process.on("unhandledRejection", (reason) => {
    reportServerError(reason, { scope: "unhandledRejection" });
  });

  process.on("uncaughtException", (error) => {
    reportServerError(error, { scope: "uncaughtException" });
  });
}
