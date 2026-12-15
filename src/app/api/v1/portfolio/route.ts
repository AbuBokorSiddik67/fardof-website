import {
  apiError,
  apiSuccess,
  logServerError,
  zodErrorDetails,
} from "@/lib/api/http";
import { listPublicProjects } from "@/modules/portfolio/application/public-project-queries";
import { publicProjectListQuerySchema } from "@/modules/portfolio/validation/public-project-query";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const query = publicProjectListQuerySchema.safeParse(
    Object.fromEntries(url.searchParams.entries()),
  );

  if (!query.success) {
    return apiError(
      "VALIDATION_ERROR",
      "Invalid portfolio query parameters.",
      422,
      zodErrorDetails(query.error),
    );
  }

  try {
    const result = await listPublicProjects(query.data);

    return apiSuccess(result.items, {
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    logServerError("GET /api/v1/portfolio", error);
    return apiError("INTERNAL_ERROR", "Unable to load portfolio projects.", 500);
  }
}
