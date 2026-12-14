"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { QrCode, Star, MessageSquare, Brain, CheckCircle } from "lucide-react";

const demoSteps = [
  {
    id: "scan-qr",
    title: "Guest scans QR",
    desc: "Guests scan the table QR code to open the restaurant feedback form. No app download is required.",
    icon: QrCode,
    visual: (
      <svg
        viewBox="0 0 200 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="demo-illustration"
        style={{ transform: "translate(20px, -10px) rotate(-5deg)" }}
      >
        <rect
          x="20"
          y="20"
          width="120"
          height="85"
          rx="12"
          fill="#0f1c26"
          stroke="#2a4a5e"
          strokeWidth="1.5"
        />
        <rect x="30" y="32" width="100" height="8" rx="4" fill="#1a3a4f" />
        <rect x="30" y="50" width="70" height="6" rx="3" fill="#2a4a5e" />
        <rect x="30" y="64" width="85" height="6" rx="3" fill="#2a4a5e" />
        <rect x="30" y="80" width="50" height="6" rx="3" fill="#2a4a5e" />
        <circle
          cx="110"
          cy="75"
          r="22"
          fill="#0d1721"
          stroke="#2a4a5e"
          strokeWidth="1.5"
        />
        <path
          d="M100 70l6 6 12-12"
          stroke="#6b879c"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="145"
          y="35"
          width="45"
          height="55"
          rx="8"
          fill="#0f1c26"
          stroke="#2a4a5e"
          strokeWidth="1.5"
        />
        <rect x="152" y="45" width="30" height="12" rx="3" fill="#1a3a4f" />
        <rect x="152" y="65" width="20" height="4" rx="2" fill="#2a4a5e" />
        <rect x="152" y="75" width="25" height="4" rx="2" fill="#2a4a5e" />
      </svg>
    ),
  },
  {
    id: "rate-exp",
    title: "Rate experience",
    desc: "Guests rate their experience using a 1–5 star rating and can optionally leave a written comment.",
    icon: Star,
    visual: (
      <svg
        viewBox="0 0 200 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="demo-illustration"
        style={{ transform: "translate(15px, -15px) rotate(3deg)" }}
      >
        <path
          d="M30 110 L50 80 L75 95 L100 55 L130 70 L160 40 L190 60"
          stroke="#2b4557"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="50"
          cy="80"
          r="8"
          fill="#a4c9e0"
          stroke="#2b4557"
          strokeWidth="2"
        />
        <circle
          cx="75"
          cy="95"
          r="8"
          fill="#a4c9e0"
          stroke="#2b4557"
          strokeWidth="2"
        />
        <circle
          cx="100"
          cy="55"
          r="8"
          fill="#a4c9e0"
          stroke="#2b4557"
          strokeWidth="2"
        />
        <circle
          cx="130"
          cy="70"
          r="8"
          fill="#a4c9e0"
          stroke="#2b4557"
          strokeWidth="2"
        />
        <circle
          cx="160"
          cy="40"
          r="8"
          fill="#a4c9e0"
          stroke="#2b4557"
          strokeWidth="2"
        />
        <circle
          cx="190"
          cy="60"
          r="8"
          fill="#a4c9e0"
          stroke="#2b4557"
          strokeWidth="2"
        />
        <rect
          x="120"
          y="15"
          width="60"
          height="30"
          rx="6"
          fill="#e8f2f8"
          stroke="#759ebc"
          strokeWidth="1.5"
        />
        <rect x="130" y="22" width="40" height="8" rx="2" fill="#759ebc" />
        <rect x="130" y="35" width="28" height="5" rx="2" fill="#a4c9e0" />
      </svg>
    ),
  },
  {
    id: "review-feedback",
    title: "Review feedback",
    desc: "Restaurant teams can review submitted feedback and understand guest experiences so they can follow up on concerns.",
    icon: MessageSquare,
    visual: (
      <svg
        viewBox="0 0 200 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="demo-illustration"
        style={{ transform: "translate(25px, -5px) rotate(-2deg)" }}
      >
        <ellipse
          cx="100"
          cy="100"
          rx="70"
          ry="35"
          fill="#0f2a17"
          stroke="#2d7d3f"
          strokeWidth="1.5"
        />
        <ellipse
          cx="100"
          cy="100"
          rx="60"
          ry="28"
          fill="#143d1f"
          stroke="#3aa854"
          strokeWidth="1"
          opacity="0.5"
        />
        <polygon
          points="100,40 140,75 115,75 135,115 65,115 85,75 60,75"
          fill="#62cc80"
        />
        <circle
          cx="100"
          cy="75"
          r="18"
          fill="#0f2a17"
          stroke="#3aa854"
          strokeWidth="1.5"
        />
        <path
          d="M92 70l6 6 12-12"
          stroke="#62cc80"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse
          cx="100"
          cy="130"
          rx="55"
          ry="8"
          fill="#0a1a0d"
          opacity="0.3"
        />
      </svg>
    ),
  },
  {
    id: "ai-insights",
    title: "AI insights & act",
    desc: "AI-generated summaries help identify recurring themes in guest feedback and highlight areas that may need improvement.",
    icon: Brain,
    visual: (
      <svg
        viewBox="0 0 200 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="demo-illustration"
        style={{ transform: "translate(20px, -10px) rotate(3deg)" }}
      >
        <path
          d="M100 18C70 18 48 40 48 68C48 101 100 132 100 132C100 132 152 101 152 68C152 40 130 18 100 18Z"
          fill="#4a3715"
          stroke="#e6bd6a"
          strokeWidth="2"
        />
        <circle
          cx="100"
          cy="67"
          r="34"
          fill="#2b210f"
          stroke="#b88935"
          strokeWidth="1.5"
        />
        <path
          d="M100 39L107 56L126 58L112 71L116 90L100 80L84 90L88 71L74 58L93 56L100 39Z"
          fill="#e6bd6a"
        />
        <path
          d="M42 112L65 102M135 108L158 98"
          stroke="#e6bd6a"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.65"
        />
      </svg>
    ),
  },
];

const accentColors = {
  "scan-qr": "var(--ds-accent)",
  "rate-exp": "var(--ds-green)",
  "review-feedback": "var(--ds-orange)",
  "ai-insights": "var(--ds-violet)",
};

const accentBgColors = {
  "scan-qr": "var(--card-accent-bg-primary)",
  "rate-exp": "var(--card-accent-bg-green)",
  "review-feedback": "var(--card-accent-bg-orange)",
  "ai-insights": "var(--card-accent-bg-violet)",
};

type StepId = (typeof demoSteps)[number]["id"];

export function DemoSection() {
  const [hoveredId, setHoveredId] = useState<StepId | null>(null);
  const [clickedId, setClickedId] = useState<StepId>("scan-qr");
  const [isManuallyCollapsed, setIsManuallyCollapsed] = useState(false);
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const containerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const effectiveExpandedId: StepId | null =
    isPointerInside && hoveredId
      ? hoveredId
      : isManuallyCollapsed
        ? null
        : clickedId;

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsAnimating(true);
      return;
    }

    const element = containerRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setIsAnimating(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsAnimating(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  const handleMouseEnter = useCallback(
    (id: StepId) => {
      if (prefersReducedMotion) return;
      setHoveredId(id);
    },
    [prefersReducedMotion],
  );

  const handleMouseLeave = useCallback(() => {
    setHoveredId(null);
  }, []);

  const handleClick = useCallback(
    (id: StepId) => {
      if (clickedId === id && !isManuallyCollapsed) {
        setIsManuallyCollapsed(true);
      } else {
        setClickedId(id);
        setIsManuallyCollapsed(false);
      }
    },
    [clickedId, isManuallyCollapsed],
  );

  const handleContainerMouseEnter = useCallback(() => {
    setIsPointerInside(true);
  }, []);

  const handleContainerMouseLeave = useCallback(() => {
    setIsPointerInside(false);
    setHoveredId(null);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.target !== e.currentTarget) return;

      const ids = demoSteps.map((step) => step.id);
      const currentIndex = Math.max(
        0,
        ids.indexOf(effectiveExpandedId ?? "scan-qr"),
      );

      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();

        const direction = e.key === "ArrowRight" ? 1 : -1;
        const newIndex = (currentIndex + direction + ids.length) % ids.length;

        setClickedId(ids[newIndex]);
        setIsManuallyCollapsed(false);
        setHoveredId(null);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();

        if (effectiveExpandedId) {
          handleClick(effectiveExpandedId);
        } else {
          setClickedId("scan-qr");
          setIsManuallyCollapsed(false);
        }
      }
    },
    [effectiveExpandedId, handleClick],
  );

  const renderStep = (
    step: (typeof demoSteps)[number],
    index: number,
    layout: "desktop" | "tablet" | "mobile",
  ) => {
    const isExpanded = effectiveExpandedId === step.id;
    const accentColor = accentColors[step.id as keyof typeof accentColors];
    const accentBgColor =
      accentBgColors[step.id as keyof typeof accentBgColors];

    const stepLabelId = `demo-step-${step.id}-${layout}-label`;

    return (
      <article
        key={`${layout}-${step.id}`}
        role="group"
        aria-labelledby={stepLabelId}
        tabIndex={0}
        onMouseEnter={
          layout !== "mobile" ? () => handleMouseEnter(step.id) : undefined
        }
        onMouseLeave={layout !== "mobile" ? handleMouseLeave : undefined}
        onClick={() => handleClick(step.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClick(step.id);
          }
        }}
        className={`lp-card relative cursor-pointer transition-all duration-500 ease-out ${
          layout === "desktop" ? "flex flex-col" : ""
        } ${layout === "mobile" ? "overflow-hidden" : ""}`}
        style={
          {
            "--mx": "50%",
            "--my": "0%",
            "--card-accent": accentColor,
            ...(layout === "desktop"
              ? {
                  gridColumn: isExpanded ? "span 2" : "span 1",
                  minWidth: 0,
                }
              : {}),
            opacity: isAnimating ? 1 : 0,
            transform: isAnimating
              ? isExpanded
                ? "translateY(-6px)"
                : "translateY(0)"
              : "translateY(20px)",
            transition:
              "opacity 0.6s ease, transform 0.4s ease, box-shadow 0.4s ease",
          } as React.CSSProperties
        }
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{
            background: `radial-gradient(ellipse at center, ${accentBgColor} 0%, transparent 70%)`,
            opacity: isExpanded ? 0.2 : 0.1,
          }}
        />

        <div
          className={`relative z-10 ${layout === "mobile" ? "p-5" : layout === "tablet" ? "p-6" : "flex flex-col h-full p-6 lg:p-8"}`}
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div
                className="lp-card-icon flex items-center justify-center shrink-0"
                style={{
                  background: `color-mix(in srgb, ${accentColor} 15%, transparent)`,
                  boxShadow: `inset 0 0 0 1px ${accentColor}`,
                  color: accentColor,
                  width: layout === "mobile" ? "36px" : "40px",
                  height: layout === "mobile" ? "36px" : "40px",
                  borderRadius: "10px",
                }}
              >
                <step.icon
                  className={layout === "mobile" ? "w-4 h-4" : "w-5 h-5"}
                />
              </div>

              <div
                className={layout === "mobile" ? "" : "flex items-center gap-3"}
              >
                <span
                  className="lp-card-category"
                  style={{
                    background: `color-mix(in srgb, ${accentColor} 12%, transparent)`,
                    borderColor: `color-mix(in srgb, ${accentColor} 20%, transparent)`,
                  }}
                >
                  Step {index + 1}
                </span>

                {layout === "mobile" && (
                  <h3 id={stepLabelId} className="lp-card-title">
                    {step.title}
                  </h3>
                )}
              </div>
            </div>

            {layout === "mobile" && (
              <button
                type="button"
                className="p-2 rounded-lg transition-colors shrink-0"
                style={{
                  background: isExpanded
                    ? "var(--ds-accent-muted)"
                    : "transparent",
                  color: isExpanded
                    ? "var(--ds-accent-text)"
                    : "var(--ds-text-2)",
                  border: `1px solid ${isExpanded ? "var(--ds-accent)" : "transparent"}`,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleClick(step.id);
                }}
                aria-label={
                  isExpanded
                    ? `Collapse step ${index + 1}`
                    : `Expand step ${index + 1}`
                }
                aria-expanded={isExpanded}
              >
                <CheckCircle
                  className={`h-5 w-5 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                />
              </button>
            )}
          </div>

          {layout !== "mobile" && (
            <h3
              id={stepLabelId}
              className="lp-card-title"
              style={
                layout === "desktop"
                  ? { fontSize: "clamp(1.125rem, 2vw, 1.375rem)" }
                  : undefined
              }
            >
              {step.title}
            </h3>
          )}

          {isExpanded && (
            <p
              className={`lp-card-desc ${layout === "desktop" ? "mb-6" : "mb-4"}`}
            >
              {step.desc}
            </p>
          )}

          {isExpanded && step.visual && (
            <div
              className={`animate-fade-in ${layout === "desktop" ? "mt-auto pt-4" : "mt-4"}`}
            >
              <div
                className="flex justify-center overflow-hidden"
                style={{ transformOrigin: "center" }}
              >
                {step.visual}
              </div>
            </div>
          )}

          {layout !== "mobile" && (
            <div
              className={`${layout === "desktop" ? "mt-auto pt-6" : "pt-4"} border-t`}
              style={{ borderColor: "rgba(255, 255, 255, 0.06)" }}
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-widest uppercase transition-all duration-200 ${layout === "tablet" ? "w-full" : ""}`}
                style={{
                  background: isExpanded ? "var(--ds-accent)" : "transparent",
                  color: isExpanded ? "#fff" : "rgba(244, 165, 176, 0.8)",
                  border: `1px solid ${isExpanded ? "var(--ds-accent)" : "rgba(122, 14, 34, 0.3)"}`,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleClick(step.id);
                }}
              >
                {isExpanded ? "SHOW LESS" : "LEARN MORE"}
              </button>
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <section
      id="demo"
      ref={containerRef}
      onMouseEnter={handleContainerMouseEnter}
      onMouseLeave={handleContainerMouseLeave}
      onKeyDown={handleKeyDown}
      className="relative py-20 lg:py-28"
      style={{ background: "var(--ds-bg)" }}
      aria-labelledby="demo-heading"
      role="region"
      tabIndex={0}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`text-center mb-12 ${isAnimating ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          style={{ transition: "opacity 0.6s ease, transform 0.6s ease" }}
        >
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-3"
            style={{ color: "var(--ds-accent-text)" }}
          >
            How it works
          </p>

          <h2
            id="demo-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight"
            style={{ color: "var(--ds-text)" }}
          >
            From table to insight in{" "}
            <span style={{ color: "var(--ds-accent-text)" }}>
              4 simple steps
            </span>
          </h2>

          <p
            className="mt-4 text-lg max-w-2xl mx-auto"
            style={{ color: "var(--ds-text-2)" }}
          >
            Zero friction for guests. Full visibility for you.
          </p>
        </div>

        <div role="group" aria-label="How it works steps">
          {/* Desktop */}
          <div
            className="hidden lg:grid lg:grid-cols-4 lg:gap-4"
            style={{ gridAutoFlow: "column" }}
          >
            {demoSteps.map((step, index) => renderStep(step, index, "desktop"))}
          </div>

          {/* Tablet */}
          <div className="hidden md:grid lg:hidden md:grid-cols-2 md:gap-4">
            {demoSteps.map((step, index) => renderStep(step, index, "tablet"))}
          </div>

          {/* Mobile */}
          <div className="md:hidden space-y-3">
            {demoSteps.map((step, index) => renderStep(step, index, "mobile"))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .demo-illustration {
          display: block;
          width: min(100%, 280px);
          height: auto;
          max-height: 200px;
          overflow: visible;
        }
      `}</style>
    </section>
  );
}

function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", handler);

    return () => {
      mediaQuery.removeEventListener("change", handler);
    };
  }, []);

  return prefersReducedMotion;
}
