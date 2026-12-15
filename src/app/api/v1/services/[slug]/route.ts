import { apiError, apiSuccess, logServerError } from "@/lib/api/http";
import { slugSchema } from "@/lib/validation/slugs";
import { getPublicServiceBySlug } from "@/modules/services/application/public-service-queries";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
): Promise<Response> {
  const { slug } = await params;
  const parsedSlug = slugSchema.safeParse(slug);

  if (!parsedSlug.success) {
    return apiError("NOT_FOUND", "Service not found.", 404);
  }

  try {
    const service = await getPublicServiceBySlug(parsedSlug.data);

    if (!service) {
      return apiError("NOT_FOUND", "Service not found.", 404);
    }

    return apiSuccess(service);
  } catch (error) {
    logServerError("GET /api/v1/services/[slug]", error);
    return apiError("INTERNAL_ERROR", "Unable to load the service.", 500);
  }
}
