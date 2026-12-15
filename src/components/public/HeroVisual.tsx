"use client";

import { useEffect, useRef } from "react";

import { BRAND } from "@/lib/brand";

const BRAND_RED = BRAND.primaryColor;

const NETWORK_NODES = [
  { x: 28, y: 98, accent: false },
  { x: 64, y: 40, accent: true },
  { x: 106, y: 80, accent: false },
  { x: 152, y: 32, accent: true },
  { x: 198, y: 86, accent: false },
  { x: 216, y: 34, accent: true },
] as const;

const NETWORK_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [2, 3],
  [2, 4],
  [3, 4],
  [3, 5],
  [4, 5],
];

const PIPELINE_STAGES = [
  { label: "Ingest", width: "88%", color: "bg-brand" },
  { label: "Transform", width: "74%", color: "bg-slate-400" },
  { label: "Store", width: "82%", color: "bg-brand-deep" },
] as const;

/**
 * Decorative hero illustration. Renders as an aria-hidden client component so
 * the pointer parallax never affects the accessible content of the hero.
 */
export function HeroVisual() {
  const visualRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = visualRef.current;
    if (!element) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const renderFrame = () => {
      currentX += (targetX - currentX) * 0.09;
      currentY += (targetY - currentY) * 0.09;

      element.style.setProperty("--hero-px", currentX.toFixed(3));
      element.style.setProperty("--hero-py", currentY.toFixed(3));

      if (
        Math.abs(targetX - currentX) > 0.002 ||
        Math.abs(targetY - currentY) > 0.002
      ) {
        frame = window.requestAnimationFrame(renderFrame);
      } else {
        frame = 0;
      }
    };

    const startFrame = () => {
      if (!frame) frame = window.requestAnimationFrame(renderFrame);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (motionQuery.matches || event.pointerType !== "mouse") return;

      const rect = element.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      startFrame();
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      startFrame();
    };

    element.addEventListener("pointermove", handlePointerMove, { passive: true });
    element.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    return () => {
      window.cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", handlePointerMove);
      element.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={visualRef}
      aria-hidden="true"
      className="relative mx-auto w-full max-w-[35rem] select-none lg:max-w-none"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="hero-glow absolute -right-4 top-6 h-52 w-52 rounded-full bg-brand/15 blur-3xl" />
        <div className="absolute -bottom-4 left-2 h-40 w-40 rounded-full bg-slate-900/5 blur-3xl" />
      </div>

      <div className="hero-visual-in relative aspect-square w-full [perspective:1200px] sm:aspect-[1.08/1]">
        <div className="hero-stage absolute inset-0">
          <div className="absolute inset-2 rounded-[2.5rem] border border-slate-200/80 bg-gradient-to-br from-white via-slate-50/90 to-brand-soft/70 shadow-[0_34px_90px_-52px_rgba(15,23,42,0.45)]" />
          <div className="hero-surface absolute inset-0 rounded-[2.25rem]" />
          <div className="absolute left-1/2 top-1/2 h-[82%] w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-200/80" />
          <div className="absolute left-1/2 top-1/2 h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/10" />
          <div className="absolute left-1/2 top-1/2 h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-slate-200" />

          {/* Animated data paths connecting the floating surfaces. */}
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 560 520"
            fill="none"
          >
            <defs>
              <linearGradient id="hero-path-gradient" x1="60" y1="380" x2="520" y2="120" gradientUnits="userSpaceOnUse">
                <stop stopColor={BRAND_RED} stopOpacity="0.5" />
                <stop offset="1" stopColor="#0F172A" stopOpacity="0.12" />
              </linearGradient>
            </defs>
            <path
              d="M126 344C182 300 214 236 306 206C370 185 422 166 478 116"
              stroke="url(#hero-path-gradient)"
              strokeWidth="1.6"
              className="hero-dash"
            />
            <path
              d="M320 330C356 306 366 258 402 224"
              stroke={BRAND_RED}
              strokeOpacity="0.26"
              strokeWidth="1.4"
              className="hero-dash hero-dash-slow"
            />
            <path
              d="M190 366C210 400 250 420 300 430"
              stroke="#0F172A"
              strokeOpacity="0.16"
              strokeWidth="1.4"
              className="hero-dash hero-dash-slow"
            />
            <circle cx="478" cy="116" r="3" fill={BRAND_RED} fillOpacity="0.55" />
            <circle cx="126" cy="344" r="2.5" fill="#0F172A" fillOpacity="0.35" />
          </svg>

          {/* Neural engine card */}
          <div className="hero-layer hero-depth-2 absolute left-[1%] top-[15%] w-[55%]">
            <div className="hero-float hero-float-delay-1 hero-glass rounded-2xl p-2.5 sm:p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand sm:h-7 sm:w-7">
                    <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                      <path d="M12 3v3M12 18v3M4.6 7.4l2.6 1.5M16.8 15.1l2.6 1.5M4.6 16.6l2.6-1.5M16.8 8.9l2.6-1.5" strokeLinecap="round" />
                      <circle cx="12" cy="12" r="3.1" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[9px] font-bold uppercase tracking-[0.14em] text-slate-900 sm:text-[11px]">
                      Neural engine
                    </p>
                    <p className="truncate text-[8px] text-slate-500 sm:text-[10px]">
                      Inference graph
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[7px] font-semibold text-emerald-700 sm:text-[8px]">
                  <span className="h-1 w-1 rounded-full bg-emerald-500" />
                  Live
                </span>
              </div>

              <svg viewBox="0 0 240 126" className="mt-1.5 h-auto w-full sm:mt-2" fill="none">
                <g stroke="#cbd5e1" strokeWidth="1.3">
                  {NETWORK_EDGES.map(([from, to]) => (
                    <line
                      key={`${from}-${to}`}
                      x1={NETWORK_NODES[from].x}
                      y1={NETWORK_NODES[from].y}
                      x2={NETWORK_NODES[to].x}
                      y2={NETWORK_NODES[to].y}
                    />
                  ))}
                </g>
                <path
                  d="M28 98C64 78 72 48 104 44C146 38 188 60 216 34"
                  stroke={BRAND_RED}
                  strokeOpacity="0.4"
                  strokeWidth="1.4"
                  className="hero-dash hero-dash-slow"
                />
                {NETWORK_NODES.map((node, index) => (
                  <g key={`${node.x}-${node.y}`}>
                    {node.accent && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={7}
                        fill={BRAND_RED}
                        className="hero-pulse"
                        style={{ animationDelay: `${index * 0.45}s` }}
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.accent ? 4.4 : 3.4}
                      fill={node.accent ? BRAND_RED : "#ffffff"}
                      stroke={node.accent ? BRAND_RED : "#94a3b8"}
                      strokeWidth="1.4"
                      style={
                        node.accent
                          ? { filter: "drop-shadow(0 0 4px rgba(229, 9, 38, 0.5))" }
                          : undefined
                      }
                    />
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Cloud security card */}
          <div className="hero-layer hero-depth-3 absolute right-0 top-[2%] w-[43%]">
            <div className="hero-float hero-float-slow hero-float-delay-2 hero-glass rounded-2xl p-2.5 sm:p-4">
              <div className="flex items-center gap-2">
                <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand sm:h-9 sm:w-9">
                  <span className="hero-glow absolute inset-0 rounded-xl bg-brand/10" />
                  <svg className="relative h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.5 19a4.5 4.5 0 1 0-1.1-8.9A6 6 0 0 0 4.7 12.3 3.5 3.5 0 0 0 5 19h12.5Z" />
                    <rect x="9.3" y="12.2" width="5.4" height="4.4" rx="1" />
                    <path d="M10.4 12.2v-1.4a1.6 1.6 0 0 1 3.2 0v1.4" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[8px] font-bold uppercase tracking-[0.08em] text-slate-900 sm:text-[10px] sm:tracking-[0.12em]">
                    Cloud security
                  </p>
                  <p className="truncate text-[8px] text-slate-500 sm:text-[9px]">
                    Zero-trust edge
                  </p>
                </div>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-brand-deep to-brand" />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[7px] font-medium text-slate-500 sm:text-[8px]">
                <span>Policy enforced</span>
                <span className="text-brand-hover">Encrypted</span>
              </div>
            </div>
          </div>

          {/* Deployment code card */}
          <div className="hero-layer hero-depth-4 absolute bottom-[3%] right-[1%] w-[50%]">
            <div className="hero-float hero-float-delay-3 hero-glass rounded-2xl p-2.5 sm:p-3.5">
              <div className="mb-1.5 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                <span className="ml-auto font-mono text-[8px] text-slate-400 sm:text-[9px]">
                  deploy.ts
                </span>
              </div>
              <pre className="overflow-hidden font-mono text-[8px] leading-relaxed text-slate-600 sm:text-[10px]">
                <code>
                  <span className="text-brand">const</span> app ={" "}
                  <span className="text-slate-900">await</span>
                  {"\n"}
                  <span className="text-brand">pipeline</span>.deploy();{"\n"}
                  <span className="text-emerald-600">✓</span> runtime isolated
                </code>
              </pre>
              <div className="mt-1.5 flex items-center gap-1.5 border-t border-slate-100 pt-1.5 text-[7px] font-medium text-slate-500 sm:text-[8px]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Build passing
              </div>
            </div>
          </div>

          {/* Automation pipeline card */}
          <div className="hero-layer hero-depth-2 absolute bottom-[7%] left-[2%] hidden w-[38%] sm:block">
            <div className="hero-float hero-float-slow hero-float-delay-4 hero-glass rounded-2xl p-3">
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-900">
                  Data pipeline
                </p>
                <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[7px] font-semibold text-slate-500">
                  3 stages
                </span>
              </div>
              <div className="mt-2 space-y-1.5">
                {PIPELINE_STAGES.map((stage, index) => (
                  <div key={stage.label} className="flex items-center gap-2">
                    <span className="w-10 text-[7px] font-medium uppercase tracking-wide text-slate-500">
                      {stage.label}
                    </span>
                    <span className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <span
                        className={`hero-progress block h-full rounded-full ${stage.color}`}
                        style={{
                          width: stage.width,
                          animationDelay: `${index * 0.5}s`,
                        }}
                      />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
