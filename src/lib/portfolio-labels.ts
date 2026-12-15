/**
 * Backwards-compatible re-export. The canonical definition lives in the
 * portfolio domain module so server queries and UI labels share one source.
 */
export {
  PROJECT_TYPE_LABELS,
  PROJECT_TYPES,
  projectTypeLabel,
  type ProjectType,
} from "@/modules/portfolio/domain/project-type";
