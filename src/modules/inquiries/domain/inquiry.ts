export const INQUIRY_STATUSES = [
  "NEW",
  "IN_PROGRESS",
  "RESPONDED",
  "CLOSED",
  "SPAM",
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export function isInquiryStatus(value: string): value is InquiryStatus {
  return (INQUIRY_STATUSES as readonly string[]).includes(value);
}

export interface InquirySummary {
  id: string;
  status: InquiryStatus;
  createdAt: Date;
}
