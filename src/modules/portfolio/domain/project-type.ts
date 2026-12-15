/**
 * Human-readable labels for the approved portfolio project types.
 * Keeps personal, internal, and concept work clearly distinguished from
 * client work, as required by the portfolio credibility rules.
 */
export const PROJECT_TYPE_LABELS = {
  CLIENT: "Client Project",
  INTERNAL: "Internal Project",
  PERSONAL: "Personal Project",
  CONCEPT: "Concept Project",
} as const;

export type ProjectType = keyof typeof PROJECT_TYPE_LABELS;

export const PROJECT_TYPES = [
  "CLIENT",
  "INTERNAL",
  "PERSONAL",
  "CONCEPT",
] as const satisfies readonly ProjectType[];

export function projectTypeLabel(type: string): string {
  return PROJECT_TYPE_LABELS[type as ProjectType] ?? `${type} Project`;
}
