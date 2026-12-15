import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client";
import { seedIdentityAndAccess } from "./seed-identity";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  loadEnvFile(".env");
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to seed the database.");
}

if (
  (process.env.NODE_ENV === "production" ||
    process.env.VERCEL_ENV === "production") &&
  process.env.ALLOW_PRODUCTION_SEED !== "true"
) {
  throw new Error(
    "Refusing to seed a production database. Seeding overwrites reviewed sample content. Set ALLOW_PRODUCTION_SEED=true only when you intentionally want to re-run the seed.",
  );
}

const url = new URL(databaseUrl);
const schema = url.searchParams.get("schema") ?? "public";
url.searchParams.delete("schema");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: url.toString() }, { schema }),
});

const categories = [
  {
    name: "Software Engineering",
    slug: "software-engineering",
    description:
      "Full-stack product engineering, APIs, and custom internal platforms.",
    sortOrder: 1,
  },
  {
    name: "AI Engineering & Automation",
    slug: "ai-engineering-automation",
    description:
      "Applied AI integration, retrieval pipelines, and workflow automation.",
    sortOrder: 2,
  },
  {
    name: "Cloud, DevOps & AppSec",
    slug: "cloud-devops-appsec",
    description:
      "Secure cloud infrastructure, CI/CD automation, and application security.",
    sortOrder: 3,
  },
];

const technologies = [
  "Next.js",
  "TypeScript",
  "PostgreSQL",
  "Prisma",
  "Tailwind CSS",
  "React",
  "Python",
  "FastAPI",
  "Terraform",
  "Kubernetes",
  "Docker",
  "GitHub Actions",
  "Trivy",
  "Node.js",
  "Redis",
  "Zod",
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const services = [
  {
    title: "Software Engineering",
    slug: "software-engineering",
    summary:
      "Production-ready web applications, custom platforms, and APIs designed with Next.js and clean modular architecture.",
    description:
      "We design and build custom full-stack applications for complex business workflows. Our approach emphasizes clear module boundaries, strict TypeScript, server-side validation, secure data access, and maintainable PostgreSQL schemas. Typical work includes public websites, authenticated admin systems, API integrations, and internal operational tools.",
    icon: "code",
    sortOrder: 1,
    seoTitle: "Software Engineering Services",
    seoDescription:
      "Full-stack web applications, custom platforms, and API engineering with Next.js, TypeScript, PostgreSQL, and Prisma.",
  },
  {
    title: "AI Engineering & Automation",
    slug: "ai-engineering-automation",
    summary:
      "Applied AI integration, retrieval pipelines, semantic search, and automated workflows built with clear safety boundaries.",
    description:
      "We help teams integrate AI capabilities into existing products without losing control of data or quality. Work includes retrieval-augmented generation pipelines, document ingestion and processing, semantic search, and human-in-the-loop workflow automation. Every implementation includes evaluation, failure handling, and guardrails appropriate to the use case.",
    icon: "cpu",
    sortOrder: 2,
    seoTitle: "AI Engineering & Automation Services",
    seoDescription:
      "Applied AI engineering, RAG pipelines, semantic search, and workflow automation with evaluation and safety controls.",
  },
  {
    title: "Cloud, DevOps & Application Security",
    slug: "cloud-devops-appsec",
    summary:
      "Secure cloud deployments, automated CI/CD, container operations, and application security reviews.",
    description:
      "We build and review infrastructure with security and repeatability in mind. Work includes infrastructure as code, automated build and deployment pipelines, containerized workloads, dependency and image scanning, and application security hardening. The goal is a production environment that is reproducible, observable, and least-privilege by default.",
    icon: "cloud",
    sortOrder: 3,
    seoTitle: "Cloud, DevOps & Application Security Services",
    seoDescription:
      "Infrastructure as code, CI/CD automation, container operations, and application security reviews.",
  },
];

interface SeedProject {
  title: string;
  slug: string;
  projectType: "CLIENT" | "INTERNAL" | "PERSONAL" | "CONCEPT";
  summary: string;
  overview: string;
  challenge: string;
  solution: string;
  features: string[];
  outcome: string;
  categorySlugs: string[];
  technologyNames: string[];
  isFeatured: boolean;
  sortOrder: number;
  publishedAt: Date;
  seoTitle: string;
  seoDescription: string;
}

const projects: SeedProject[] = [
  {
    title: "Academic Management Platform",
    slug: "academic-management-platform",
    projectType: "PERSONAL",
    summary:
      "A full-stack platform for university department workflows, course scheduling, and grade management.",
    overview:
      "A personal full-stack project exploring how academic departments can manage course scheduling, student records, and grade submission in one role-aware application.",
    challenge:
      "Academic administrative work is often split across spreadsheets and disconnected internal tools, which makes scheduling conflicts and grade submission status hard to track.",
    solution:
      "Built a modular Next.js application with TypeScript and Prisma on PostgreSQL. Server-side validation, role-aware access checks, and explicit workflow states keep administrative actions consistent.",
    features: [
      "Role-based access for administrators, faculty, and students",
      "Course scheduling with conflict detection",
      "Grade submission workflow and audit trail",
      "Responsive, keyboard-accessible dashboards",
    ],
    outcome:
      "Personal project used to explore role-based academic workflows. It has not been delivered as a client engagement.",
    categorySlugs: ["software-engineering"],
    technologyNames: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Tailwind CSS",
    ],
    isFeatured: true,
    sortOrder: 1,
    publishedAt: new Date("2025-11-10T09:00:00.000Z"),
    seoTitle: "Academic Management Platform — Personal Project",
    seoDescription:
      "A personal full-stack project for academic scheduling, grade management, and role-based workflows.",
  },
  {
    title: "AI Document Intelligence Engine",
    slug: "ai-document-intelligence-engine",
    projectType: "INTERNAL",
    summary:
      "An internal document ingestion and retrieval prototype for searching technical specifications.",
    overview:
      "An internal prototype that ingests technical documents, creates searchable embeddings, and returns cited answers through a retrieval-augmented generation pipeline.",
    challenge:
      "Engineers spend significant time manually searching long technical manuals for configuration rules and compliance details.",
    solution:
      "Implemented a Python and FastAPI ingestion service with document chunking and vector indexing, paired with a small React interface for semantic search and citation review.",
    features: [
      "Document ingestion and chunking pipeline",
      "Vector similarity search with citation links",
      "Human review before accepting generated answers",
      "Evaluation checklist for answer quality",
    ],
    outcome:
      "Internal prototype for evaluating retrieval quality. No production client deployment is claimed.",
    categorySlugs: ["ai-engineering-automation"],
    technologyNames: ["Python", "FastAPI", "React", "TypeScript"],
    isFeatured: true,
    sortOrder: 2,
    publishedAt: new Date("2025-10-14T09:00:00.000Z"),
    seoTitle: "AI Document Intelligence Engine — Internal Project",
    seoDescription:
      "An internal prototype for document ingestion, semantic search, and citation-backed answers.",
  },
  {
    title: "Zero-Trust Cloud Infrastructure",
    slug: "zero-trust-cloud-infrastructure",
    projectType: "CONCEPT",
    summary:
      "A reference DevSecOps architecture with Terraform, container scanning, and automated deployment gates.",
    overview:
      "A concept architecture demonstrating reproducible cloud provisioning and security checks before application changes reach a production-like environment.",
    challenge:
      "Demonstrating how infrastructure and deployment automation can enforce least-privilege access and security gates instead of relying on manual review.",
    solution:
      "Combined modular Terraform, containerized workloads, and GitHub Actions workflows that run linting, vulnerability scans, and image checks before deployment.",
    features: [
      "Modular Terraform infrastructure definitions",
      "Automated CI/CD security gates",
      "Container image scanning with Trivy",
      "Least-privilege cloud identity model",
    ],
    outcome:
      "Concept architecture used to document and test a reproducible security-first deployment workflow.",
    categorySlugs: ["cloud-devops-appsec"],
    technologyNames: [
      "Terraform",
      "Kubernetes",
      "Docker",
      "GitHub Actions",
      "Trivy",
    ],
    isFeatured: true,
    sortOrder: 3,
    publishedAt: new Date("2025-09-22T09:00:00.000Z"),
    seoTitle: "Zero-Trust Cloud Infrastructure — Concept Project",
    seoDescription:
      "A concept DevSecOps architecture using Terraform, GitHub Actions, container scanning, and least-privilege access.",
  },
  {
    title: "High-Throughput E-Commerce Core API",
    slug: "high-throughput-ecommerce-core-api",
    projectType: "CONCEPT",
    summary:
      "A reference backend exploring transactional inventory allocation, caching, and idempotent webhook handling.",
    overview:
      "A concept backend focused on correctness under concurrent order traffic, using database transactions and caching for product reads.",
    challenge:
      "Flash-sale style traffic can create inventory consistency and duplicate-processing problems if order and webhook handling are not designed carefully.",
    solution:
      "Designed a modular TypeScript service with PostgreSQL transactions for inventory allocation, Redis caching for hot reads, and idempotent payment webhook processing.",
    features: [
      "Transactional order and inventory allocation",
      "Idempotent webhook processing",
      "Redis caching for frequently read product data",
      "Request validation with Zod",
    ],
    outcome:
      "Concept implementation used for load-testing and transaction design practice. It is not represented as client work.",
    categorySlugs: ["software-engineering"],
    technologyNames: ["Node.js", "TypeScript", "PostgreSQL", "Redis", "Zod"],
    isFeatured: false,
    sortOrder: 4,
    publishedAt: new Date("2025-08-18T09:00:00.000Z"),
    seoTitle: "E-Commerce Core API — Concept Project",
    seoDescription:
      "A concept backend exploring transactional inventory allocation, caching, and idempotent webhook processing.",
  },
];

async function seedCategories(): Promise<void> {
  for (const category of categories) {
    await prisma.projectCategory.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        sortOrder: category.sortOrder,
      },
      create: category,
    });
  }
}

async function seedTechnologies(): Promise<void> {
  for (const name of technologies) {
    const slug = slugify(name);
    await prisma.technology.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  }
}

async function seedServices(): Promise<void> {
  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {
        ...service,
        status: "PUBLISHED",
      },
      create: {
        ...service,
        status: "PUBLISHED",
      },
    });
  }
}

async function seedProjects(): Promise<void> {
  const categoryRows = await prisma.projectCategory.findMany({
    select: { id: true, slug: true },
  });
  const technologyRows = await prisma.technology.findMany({
    select: { id: true, name: true },
  });

  const categoryIdBySlug = new Map(
    categoryRows.map((category) => [category.slug, category.id]),
  );
  const technologyIdByName = new Map(
    technologyRows.map((technology) => [technology.name, technology.id]),
  );

  for (const project of projects) {
    const categoryIds = project.categorySlugs.map((slug) => {
      const id = categoryIdBySlug.get(slug);

      if (!id) {
        throw new Error(`Seed category ${slug} was not created.`);
      }

      return id;
    });

    const technologyIds = project.technologyNames.map((name) => {
      const id = technologyIdByName.get(name);

      if (!id) {
        throw new Error(`Seed technology ${name} was not created.`);
      }

      return id;
    });

    const scalarData = {
      title: project.title,
      projectType: project.projectType,
      summary: project.summary,
      overview: project.overview,
      challenge: project.challenge,
      solution: project.solution,
      features: project.features,
      outcome: project.outcome,
      clientName: null,
      clientDisclosureApproved: false,
      liveDemoUrl: null,
      repositoryUrl: null,
      status: "PUBLISHED" as const,
      isFeatured: project.isFeatured,
      publishedAt: project.publishedAt,
      sortOrder: project.sortOrder,
      seoTitle: project.seoTitle,
      seoDescription: project.seoDescription,
      archivedAt: null,
    };

    await prisma.project.upsert({
      where: { slug: project.slug },
      update: {
        ...scalarData,
        categories: {
          deleteMany: {},
          create: categoryIds.map((categoryId) => ({ categoryId })),
        },
        technologies: {
          deleteMany: {},
          create: technologyIds.map((technologyId) => ({ technologyId })),
        },
      },
      create: {
        ...scalarData,
        slug: project.slug,
        categories: {
          create: categoryIds.map((categoryId) => ({ categoryId })),
        },
        technologies: {
          create: technologyIds.map((technologyId) => ({ technologyId })),
        },
      },
    });
  }
}

async function main(): Promise<void> {
  await seedIdentityAndAccess(prisma);
  await seedCategories();
  await seedTechnologies();
  await seedServices();
  await seedProjects();

  const [permissionCount, roleCount, serviceCount, projectCount] =
    await Promise.all([
      prisma.permission.count(),
      prisma.role.count(),
      prisma.service.count(),
      prisma.project.count(),
    ]);

  console.log(
    `Seed complete: ${permissionCount} permissions, ${roleCount} roles, ${serviceCount} services, ${projectCount} projects.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
