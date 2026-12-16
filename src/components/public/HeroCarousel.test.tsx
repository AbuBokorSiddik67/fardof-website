import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { HeroCarousel, type HeroSlide } from "./HeroCarousel";

const slides: HeroSlide[] = [
  {
    id: "software-engineering",
    index: "01",
    title: "Software Engineering",
    highlight: "Full-Stack",
    highlightLabel: "Web & APIs",
    primaryImage: { src: "/hero/software-team.jpg", alt: "Team coding together" },
    secondaryImage: { src: "/hero/software-code.jpg", alt: "Code on screens" },
  },
  {
    id: "ai-engineering-automation",
    index: "02",
    title: "AI Engineering & Automation",
    highlight: "RAG & LLM",
    highlightLabel: "Automated workflows",
    primaryImage: { src: "/hero/ai-workshop.jpg", alt: "Team workshop" },
    secondaryImage: { src: "/hero/ai-dashboard.jpg", alt: "Analytics dashboard" },
  },
];

describe("HeroCarousel", () => {
  it("renders the first slide as active with an accessible carousel structure", () => {
    const html = renderToStaticMarkup(<HeroCarousel slides={slides} />);

    assert.match(html, /aria-roledescription="carousel"/);
    assert.match(html, /aria-roledescription="slide"/);
    assert.match(html, /aria-label="1 of 2: Software Engineering"/);
    assert.match(html, /aria-label="2 of 2: AI Engineering &amp; Automation"/);
    assert.match(html, /aria-hidden="false"/);
    assert.match(html, /aria-hidden="true"/);
    assert.match(html, /alt="Team coding together"/);
    assert.match(html, /alt="Analytics dashboard"/);
  });

  it("exposes dot and pause controls and keeps motion reduced-motion safe", () => {
    const html = renderToStaticMarkup(<HeroCarousel slides={slides} />);

    assert.match(html, /aria-label="Show slide 1: Software Engineering"/);
    assert.match(html, /aria-label="Show slide 2: AI Engineering &amp; Automation"/);
    assert.match(html, /aria-label="Pause hero carousel"/);
    assert.match(html, /motion-reduce:transition-none/);
    assert.doesNotMatch(html, /Global Offices|Tech Professionals|Countries Served/);
  });
});
