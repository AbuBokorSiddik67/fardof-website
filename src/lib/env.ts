import { z } from "zod";

const PLACEHOLDER_AUTH_SECRET = "replace-with-a-long-random-secret";
const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);

function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

const serverEnvSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    APP_URL: z
      .url("APP_URL must be a valid URL")
      .refine(isHttpUrl, "APP_URL must use http or https"),
    DATABASE_URL: z
      .string()
      .min(1, "DATABASE_URL is required")
      .refine(
        (value) =>
          value.startsWith("postgresql://") || value.startsWith("postgres://"),
        "DATABASE_URL must be a PostgreSQL connection string",
      ),
    AUTH_SECRET: z
      .string()
      .min(16, "AUTH_SECRET must be at least 16 characters"),
  })
  .superRefine((env, ctx) => {
    if (
      env.NODE_ENV === "production" &&
      env.AUTH_SECRET === PLACEHOLDER_AUTH_SECRET
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["AUTH_SECRET"],
        message: "AUTH_SECRET must not use the placeholder value in production",
      });
    }

    if (env.NODE_ENV === "production") {
      try {
        const appUrl = new URL(env.APP_URL);

        if (
          appUrl.protocol !== "https:" &&
          !LOOPBACK_HOSTNAMES.has(appUrl.hostname)
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["APP_URL"],
            message: "APP_URL must use HTTPS in production",
          });
        }
      } catch {
        // The base APP_URL validator reports invalid URLs.
      }
    }
  });

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(
  rawEnv: Record<string, string | undefined>,
): ServerEnv {
  const result = serverEnvSchema.safeParse({
    NODE_ENV: rawEnv.NODE_ENV,
    APP_URL: rawEnv.APP_URL,
    DATABASE_URL: rawEnv.DATABASE_URL,
    AUTH_SECRET: rawEnv.AUTH_SECRET,
  });

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment configuration: ${details}`);
  }

  return result.data;
}

let cachedServerEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("Server environment variables cannot be accessed in the browser");
  }

  if (!cachedServerEnv) {
    cachedServerEnv = parseServerEnv(process.env);
  }

  return cachedServerEnv;
}
