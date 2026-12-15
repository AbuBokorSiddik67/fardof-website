import { apiError, apiSuccess, logServerError } from "@/lib/api/http";
import { slugSchema } from "@/lib/validation/slugs";
import { getPublicProjectBySlug } from "@/modules/portfolio/application/public-project-queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  const { slug } = await params;
  const parsedSlug = slugSchema.safeParse(slug);

  if (!parsedSlug.success) {
    return apiError("NOT_FOUND", "Project not found.", 404);
  }

  try {
    const project = await getPublicProjectBySlug(parsedSlug.data);

    if (!project) {
      return apiError("NOT_FOUND", "Project not found.", 404);
    }

    return apiSuccess(project);
  } catch (error) {
    logServerError("GET /api/v1/portfolio/[slug]", error);
    return apiError("INTERNAL_ERROR", "Unable to load the project.", 500);
  }
}
