import { prisma } from "@/lib/db";
import type { InquirySummary } from "@/modules/inquiries/domain/inquiry";

export interface CreateInquiryData {
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
  serviceId?: string;
}

export async function createInquiry(
  data: CreateInquiryData,
): Promise<InquirySummary> {
  return prisma.inquiry.create({
    data: {
      name: data.name,
      email: data.email,
      company: data.company ?? null,
      subject: data.subject,
      message: data.message,
      serviceId: data.serviceId ?? null,
    },
    select: {
      id: true,
      status: true,
      createdAt: true,
    },
  });
}
