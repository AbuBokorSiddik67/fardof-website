import { apiError, apiSuccess, logServerError } from "@/lib/api/http";
import { listPublicServices } from "@/modules/services/application/public-service-queries";

export async function GET(): Promise<Response> {
  try {
    const services = await listPublicServices();
    return apiSuccess(services);
  } catch (error) {
    logServerError("GET /api/v1/services", error);
    return apiError("INTERNAL_ERROR", "Unable to load services.", 500);
  }
}
