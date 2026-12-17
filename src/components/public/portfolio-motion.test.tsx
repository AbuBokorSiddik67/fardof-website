import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ProjectCover } from "./ProjectCover";
import { ProjectGallery } from "./ProjectGallery";
import { PublicProjectCard } from "./PublicProjectCard";
import type {
  PublicProjectCard as PublicProjectCardData,
  PublicProjectImage,
} from "@/modules/portfolio/domain/project";

const coverImage: PublicProjectImage = {
  id: "image-1",
  altText: "Project dashboard screenshot",
  caption: "Operations dashboard",
  sortOrder: 0,
  isCover: true,
  media: {
    storageKey: "projects/demo/cover.png",
    mimeType: "image/png",
    width: 1600,
    height: 900,
  },
};

const project: PublicProjectCardData = {
  id: "project-1",
  slug: "demo-project",
  title: "Demo Project",
  projectType: "PERSONAL",
  summary: "A published project summary that stays visible.",
  isFeatured: true,
  publishedAt: new Date("2025-01-01T00:00:00.000Z"),
  categories: [{ id: "category-1", name: "Software Engineering", slug: "software-engineering" }],
  technologies: [
    { id: "tech-1", name: "TypeScript", slug: "typescript", icon: null },
  ],
  coverImage,
};

describe("ProjectCover", () => {
  it("applies a motion-safe 1.02 hover zoom only when requested", () => {
    const zooming = renderToStaticMarkup(
      <ProjectCover image={coverImage} title="Demo Project" zoomOnHover />,
    );
    const staticCover = renderToStaticMarkup(
      <ProjectCover image={coverImage} title="Demo Project" />,
    );

    assert.match(zooming, /class="object-cover transition-\[scale\] duration-300 ease-\[var\(--ease-out\)\] motion-safe:group-hover\/card:scale-\[1\.02\]"/);
    assert.match(zooming, /alt="Project dashboard screenshot"/);
    assert.doesNotMatch(staticCover, /scale-\[1\.02\]/);
  });

  it("renders a neutral placeholder without a zoom target when no image exists", () => {
    const html = renderToStaticMarkup(
      <ProjectCover image={null} title="Demo Project" zoomOnHover />,
    );

    assert.match(html, /aria-hidden="true"/);
    assert.match(html, />DP</);
    assert.doesNotMatch(html, /<img/);
    assert.doesNotMatch(html, /scale-\[1\.02\]/);
  });

  it("shows a safe live demo link in the cover slot when no image exists", () => {
    const html = renderToStaticMarkup(
      <ProjectCover
        image={null}
        title="Demo Project"
        liveDemoUrl="https://demo.example.com/app"
        zoomOnHover
      />,
    );

    assert.match(html, /Live project/);
    assert.match(html, /demo\.example\.com/);
    assert.match(html, /href="https:\/\/demo\.example\.com\/app"/);
    assert.match(html, /target="_blank"/);
    assert.match(html, /rel="noopener noreferrer"/);
    assert.match(html, /Visit live site/);
    assert.doesNotMatch(html, /<iframe/);
    assert.doesNotMatch(html, /scale-\[1\.02\]/);
  });

  it("does not render an unsafe live demo URL", () => {
    const html = renderToStaticMarkup(
      <ProjectCover
        image={null}
        title="Demo Project"
        liveDemoUrl="javascript:alert(1)"
      />,
    );

    assert.match(html, /aria-hidden="true"/);
    assert.match(html, />DP</);
    assert.doesNotMatch(html, /javascript:/);
    assert.doesNotMatch(html, /Visit live site/);
  });
});

describe("ProjectGallery", () => {
  it("keeps aspect ratios and bounds image zoom without adding lightbox controls", () => {
    const html = renderToStaticMarkup(
      <ProjectGallery images={[coverImage]} projectTitle="Demo Project" />,
    );

    assert.match(html, /aspect-\[4\/3\]/);
    assert.match(html, /overflow-hidden/);
    assert.match(html, /class="object-cover transition-\[scale\] duration-300 ease-\[var\(--ease-out\)\] motion-safe:group-hover:scale-\[1\.02\]"/);
    assert.match(html, /alt="Project dashboard screenshot"/);
    assert.match(html, /Operations dashboard/);
    assert.doesNotMatch(html, /<button/);
    assert.doesNotMatch(html, /role="dialog"/);
  });
});

describe("PublicProjectCard", () => {
  it("keeps metadata visible and applies hover lift, image zoom, and arrow motion", () => {
    const html = renderToStaticMarkup(<PublicProjectCard project={project} />);

    assert.match(html, /group\/card/);
    assert.match(html, /motion-safe:hover:-translate-y-0\.5/);
    assert.match(html, /motion-safe:group-hover\/card:scale-\[1\.02\]/);
    assert.match(html, /Software Engineering/);
    assert.match(html, /Personal Project/);
    assert.match(html, /Featured/);
    assert.match(html, /A published project summary that stays visible\./);
    assert.match(html, /TypeScript/);
    assert.match(html, /motion-safe:group-hover\/link:translate-x-0\.5/);
    assert.doesNotMatch(html, /opacity-0/);
    assert.doesNotMatch(html, /invisible/);
  });
});
