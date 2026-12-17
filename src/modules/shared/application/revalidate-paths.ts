import { revalidatePath } from "next/cache";

/**
 * Public content is rendered from request-time database queries, but explicit
 * invalidation keeps the router cache and any future cached data correct after
 * a CMS mutation. Admin paths are refreshed as well so status changes appear
 * immediately.
 */
export function revalidateProjectContent(): void {
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/portfolio/[slug]", "page");
  revalidatePath("/admin");
  revalidatePath("/admin/portfolio");
  revalidatePath("/admin/portfolio/[id]", "page");
  revalidatePath("/admin/portfolio/[id]/images", "page");
}

export function revalidateServiceContent(): void {
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/services/[slug]", "page");
  revalidatePath("/admin");
  revalidatePath("/admin/services");
}

export function revalidateInquiryContent(): void {
  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin/inquiries/[id]", "page");
}

export function revalidateAdminUsers(): void {
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/admin/users/[id]", "page");
  revalidatePath("/admin/roles");
}

export function revalidateAuditLog(): void {
  revalidatePath("/admin/audit");
}

export function revalidateMediaContent(): void {
  revalidatePath("/admin/media");
  revalidatePath("/admin/portfolio");
}

export function revalidateTaxonomyContent(): void {
  revalidatePath("/portfolio");
  revalidatePath("/admin/portfolio");
  revalidatePath("/admin/portfolio/categories");
  revalidatePath("/admin/portfolio/technologies");
}
