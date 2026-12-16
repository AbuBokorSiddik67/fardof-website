import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, ButtonLink, Card, SectionHeading, buttonStyles } from "./index";

describe("SectionHeading", () => {
  it("renders a section-level h2 by default", () => {
    const html = renderToStaticMarkup(<SectionHeading title="Section title" />);
    assert.match(html, /<h2[^>]*>Section title<\/h2>/);
  });

  it("renders an h1 when used as the page title", () => {
    const html = renderToStaticMarkup(<SectionHeading as="h1" title="Page title" />);
    assert.match(html, /<h1[^>]*>Page title<\/h1>/);
    assert.doesNotMatch(html, /<h2/);
  });
});

describe("ButtonLink", () => {
  it("renders a single anchor with button styling and no nested button", () => {
    const html = renderToStaticMarkup(<ButtonLink href="/contact">Contact</ButtonLink>);
    assert.match(html, /^<a /);
    assert.match(html, /href="\/contact"/);
    assert.doesNotMatch(html, /<button/);
  });
});

describe("Button", () => {
  it("keeps button semantics for form actions", () => {
    const html = renderToStaticMarkup(<Button type="submit">Send</Button>);
    assert.match(html, /^<button /);
    assert.match(html, /type="submit"/);
  });

  it("does not suppress the global focus-visible outline", () => {
    const html = renderToStaticMarkup(<Button>Send</Button>);
    assert.doesNotMatch(html, /focus:outline-none/);
  });
});

describe("buttonStyles", () => {
  it("composes variant, size, and custom classes consistently", () => {
    const classes = buttonStyles({ variant: "outline", size: "lg", className: "w-full" });
    assert.match(classes, /border-slate-300/);
    assert.match(classes, /px-6 py-3 text-base/);
    assert.match(classes, /w-full$/);
  });

  it("uses explicit transitions and motion-safe hover/active/disabled feedback", () => {
    const classes = buttonStyles();

    assert.doesNotMatch(classes, /\btransition-all\b/);
    assert.match(classes, /transition-\[background-color,border-color,color,box-shadow,opacity,translate,transform\]/);
    assert.match(classes, /motion-safe:hover:not-active:-translate-y-0\.5/);
    assert.match(classes, /active:translate-y-0/);
    assert.match(classes, /focus-visible:outline-2/);
    assert.match(classes, /disabled:opacity-50/);
  });
});

describe("Card", () => {
  it("adds hover transitions and motion-safe lift only when hoverEffect is enabled", () => {
    const plain = renderToStaticMarkup(<Card>Plain</Card>);
    const interactive = renderToStaticMarkup(
      <Card hoverEffect>Interactive</Card>,
    );

    assert.doesNotMatch(plain, /motion-safe:hover:-translate-y-0\.5/);
    assert.match(interactive, /transition-\[border-color,box-shadow,translate,transform\]/);
    assert.match(interactive, /motion-safe:hover:-translate-y-0\.5/);
    assert.match(interactive, /hover:border-brand/);
    assert.match(interactive, /hover:shadow-md/);
  });
});
