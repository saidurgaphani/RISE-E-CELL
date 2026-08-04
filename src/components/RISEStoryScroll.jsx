import React, { useRef, useState, useEffect } from "react";
import { MorphingCursor } from "./ui/morphing-cursor";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export const FlowSection = ({
  className,
  style = {},
  children,
  "aria-label": ariaLabel,
  ...props
}) => (
  <section
    data-flow-section
    aria-label={ariaLabel}
    className={cx(
      "absolute inset-0 h-full w-full overflow-hidden [will-change:transform,opacity] [backface-visibility:hidden] [transform:translateZ(0)]",
      className
    )}
    style={style}
    {...props}
  >
    <div
      data-flow-inner
      className="page-container relative flex flex-col justify-between py-10 sm:py-12 md:py-16 lg:py-20 [will-change:transform]"
    >
      {children}
    </div>
  </section>
);

export function RISEStoryScroll() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;

      if (!section || !stage || reducedMotion) return;

      const panels = gsap.utils.toArray(
        stage.querySelectorAll("[data-flow-section]")
      );

      if (panels.length < 2) return;

      ScrollTrigger.getById("rise-story-master")?.kill();

      // Reset and set base styles for all panels
      gsap.set(panels, {
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        visibility: "visible",
        opacity: 1,
      });

      gsap.set(panels, {
        zIndex: (index) => (index + 1) * 10,
      });

      gsap.set(panels[0], {
        yPercent: 0,
      });

      gsap.set(panels.slice(1), {
        yPercent: 100,
        autoAlpha: 1,
      });

      // Measure exact content layout overflow height using child offsets
      const getInnerScrollDist = (panel) => {
        const inner = panel.querySelector("[data-flow-inner]");
        if (!inner) return 0;
        const stageHeight = stage.clientHeight || window.innerHeight;
        const children = Array.from(inner.children);
        if (!children.length) return 0;
        const firstChildTop = children[0].offsetTop || 40;
        const lastChild = children[children.length - 1];
        const lastChildBottom = lastChild.offsetTop + lastChild.offsetHeight;
        const realContentHeight = lastChildBottom + firstChildTop;
        const overflow = realContentHeight - stageHeight;
        return overflow > 10 ? Math.ceil(overflow) : 0;
      };

      const getCalculatedTotalUnits = () => {
        const vpHeight = window.visualViewport?.height || window.innerHeight;
        let units = 0;
        panels.forEach((p, idx) => {
          if (idx > 0) units += vpHeight;
          units += getInnerScrollDist(p);
        });
        return units;
      };

      const timeline = gsap.timeline({
        defaults: {
          ease: "none",
        },
        scrollTrigger: {
          id: "rise-story-master",
          trigger: section,
          start: "top top",
          end: () => `+=${Math.round(getCalculatedTotalUnits())}`,
          pin: stage,
          pinSpacing: true,
          scrub: true, // Direct 1:1 scroll response with zero hold delay
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // 1. Inner scroll for Panel 1 if content exceeds viewport
      const p0Dist = getInnerScrollDist(panels[0]);
      const p0Inner = panels[0].querySelector("[data-flow-inner]");
      if (p0Dist > 0 && p0Inner) {
        timeline.to(
          p0Inner,
          {
            y: -p0Dist,
            duration: p0Dist,
            ease: "none",
          },
          ">"
        );
      }

      // 2. Strictly sequential 1:1 panel transitions and inner content scrolling
      panels.slice(1).forEach((panel, index) => {
        const previousPanel = panels[index];
        const vpHeight = window.visualViewport?.height || window.innerHeight;

        // Panel enters straight upward at 1:1 viewport height speed
        timeline.fromTo(
          panel,
          {
            yPercent: 100,
            autoAlpha: 1,
          },
          {
            yPercent: 0,
            duration: vpHeight,
            ease: "none",
          },
          ">"
        );

        timeline.set(previousPanel, {
          pointerEvents: "none",
        });

        // Inner content scrolls smoothly at 1:1 pixel speed if overflow exists
        const dist = getInnerScrollDist(panel);
        const inner = panel.querySelector("[data-flow-inner]");
        if (dist > 0 && inner) {
          timeline.to(
            inner,
            {
              y: -dist,
              duration: dist,
              ease: "none",
            },
            ">"
          );
        }
      });

      const refreshTimer = setTimeout(() => {
        ScrollTrigger.refresh(true);
      }, 300);

      if (document.fonts) {
        document.fonts.ready.then(() => {
          ScrollTrigger.refresh(true);
        });
      }

      return () => {
        clearTimeout(refreshTimer);
        timeline.scrollTrigger?.kill();
        timeline.kill();
      };
    },
    {
      scope: sectionRef,
      dependencies: [reducedMotion],
      revertOnUpdate: true,
    }
  );

  if (reducedMotion) {
    return (
      <section className="relative w-full" aria-label="RISE story">
        {renderSections()}
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="relative w-full" aria-label="RISE story">
      <div
        ref={stageRef}
        className="relative h-[100svh] min-h-[680px] w-full overflow-hidden"
      >
        {renderSections()}
      </div>
    </section>
  );
}

function renderSections() {
  return (
    <>
      {/* Section 1 — About RISE */}
      <FlowSection
        aria-label="About RISE"
        style={{
          backgroundColor: "#101010",
          color: "#EEE9DC",
        }}
      >
        <div className="flex flex-col gap-4 sm:gap-5">
          <span className="text-[clamp(0.75rem,0.9vw,0.95rem)] font-semibold uppercase tracking-[0.2em] text-[#aaa394]">
            01 — About RISE
          </span>
          <h2 className="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase leading-[0.84] tracking-[-0.055em]">
            <MorphingCursor
              text="Ideas"
              hoverText="Vision"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#C8A15A"
              revealColor="#080808"
              circleSize={180}
            />
            <br />
            <MorphingCursor
              text="Become"
              hoverText="Create"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#C8A15A"
              revealColor="#080808"
              circleSize={180}
            />
            <br />
            <MorphingCursor
              text="Impact"
              hoverText="Change"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#C8A15A"
              revealColor="#080808"
              circleSize={180}
            />
          </h2>
          <p className="max-w-[56ch] text-[clamp(1.1rem,1.7vw,1.65rem)] font-normal leading-[1.4]">
            Empowering the next generation of student builders to bridge the gap between theoretical concepts and real-world execution.
          </p>
        </div>

        <div className="my-[clamp(1rem,1.8vw,2.25rem)] border-none border-t border-[#EEE9DC]/20" />

        <div className="flex flex-col gap-4">
          <p className="max-w-[56ch] text-[clamp(1.1rem,1.7vw,1.65rem)] font-normal leading-[1.4]">
            RISE is the Research, Innovation, Startup &amp; Entrepreneurship Cell of Narsimha Reddy Engineering College—built to help students question boldly, experiment freely, and turn promising ideas into meaningful outcomes.
          </p>
        </div>
      </FlowSection>

      {/* Section 2 — Our Purpose */}
      <FlowSection
        aria-label="Our Purpose"
        style={{
          backgroundColor: "#181818",
          color: "#EEE9DC",
        }}
      >
        <div className="flex flex-col gap-4 sm:gap-5">
          <span className="text-[clamp(0.75rem,0.9vw,0.95rem)] font-semibold uppercase tracking-[0.2em] text-[#aaa394]">
            02 — Our Purpose
          </span>
          <h2 className="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase leading-[0.84] tracking-[-0.055em]">
            <MorphingCursor
              text="Think"
              hoverText="Dream"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#C8A15A"
              revealColor="#080808"
              circleSize={180}
            />
            <br />
            <MorphingCursor
              text="Build"
              hoverText="Shape"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#C8A15A"
              revealColor="#080808"
              circleSize={180}
            />
            <br />
            <MorphingCursor
              text="Rise"
              hoverText="Soar"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#C8A15A"
              revealColor="#080808"
              circleSize={180}
            />
          </h2>
          <p className="max-w-[56ch] text-[clamp(1.1rem,1.7vw,1.65rem)] font-normal leading-[1.4]">
            We create an environment where curiosity is supported by action, collaboration, and the confidence to build.
          </p>
        </div>

        <div className="my-[clamp(1rem,1.8vw,2.25rem)] border-none border-t border-[#EEE9DC]/20" />

        {/* 3 cols x 2 rows grid with 40-56px gaps */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 md:gap-x-12 md:gap-y-8">
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              Research
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              Explore problems with curiosity, evidence, and a willingness to question existing assumptions.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              Innovation
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.2rem)] leading-[1.5] opacity-75">
              Transform observations and ideas into practical solutions through experimentation and iteration.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              Startups
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              Learn how promising solutions can become structured, sustainable, and impactful ventures.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              Workshops
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              Hands-on sessions designed to build practical skills, entrepreneurial thinking, and confidence.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              Hackathons
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              Collaborative challenges where students solve real problems under focused time constraints.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              Community
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              A student-led network that encourages collaboration, ownership, leadership, and shared growth.
            </p>
          </div>
        </div>

        <div className="my-[clamp(1rem,1.8vw,2.25rem)] border-none border-t border-[#EEE9DC]/20" />

        <p className="max-w-[56ch] text-[clamp(1.05rem,1.6vw,1.55rem)] font-medium leading-[1.4] opacity-80">
          Every project begins with one question—how can this help students think bigger and build better?
        </p>
      </FlowSection>

      {/* Section 3 — How RISE Works */}
      <FlowSection
        aria-label="How RISE Works"
        style={{
          backgroundColor: "#EEE9DC",
          color: "#080808",
        }}
      >
        <div className="flex flex-col gap-4 sm:gap-5">
          <span className="text-[clamp(0.75rem,0.9vw,0.95rem)] font-semibold uppercase tracking-[0.2em] text-[#080808]/60">
            03 — The Journey
          </span>
          <h2 className="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase leading-[0.84] tracking-[-0.055em]">
            <MorphingCursor
              text="Explore"
              hoverText="Discover"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#080808"
              revealColor="#EEE9DC"
              circleSize={180}
            />
            <br />
            <MorphingCursor
              text="Create"
              hoverText="Invent"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#080808"
              revealColor="#EEE9DC"
              circleSize={180}
            />
            <br />
            <MorphingCursor
              text="Launch"
              hoverText="Ignite"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#080808"
              revealColor="#EEE9DC"
              circleSize={180}
            />
          </h2>
          <p className="max-w-[56ch] text-[clamp(1.1rem,1.7vw,1.65rem)] font-normal leading-[1.4]">
            A clear journey that helps students move from curiosity to action without unnecessary complexity.
          </p>
        </div>

        <div className="my-[clamp(1rem,1.8vw,2.25rem)] border-none border-t border-black/20" />

        {/* 3 cols x 2 rows grid with 40-56px gaps */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 md:gap-x-12 md:gap-y-8">
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              01 — Discover
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              Identify meaningful problems, emerging opportunities, and questions worth exploring.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              02 — Experiment
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              Test ideas through research, prototypes, workshops, challenges, and collaborative learning.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              03 — Validate
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              Gather feedback, refine assumptions, and understand whether a solution creates real value.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              04 — Build
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              Turn validated ideas into stronger prototypes, projects, or early-stage ventures.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              05 — Present
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              Communicate ideas clearly through demonstrations, pitches, exhibitions, and competitions.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              06 — Grow
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-75">
              Develop leadership, teamwork, technical confidence, and an entrepreneurial mindset.
            </p>
          </div>
        </div>
      </FlowSection>

      {/* Section 4 — Our Vision */}
      <FlowSection
        aria-label="Our Vision"
        style={{
          backgroundColor: "#C8A15A",
          color: "#080808",
        }}
      >
        <div className="flex flex-col gap-4 sm:gap-5">
          <span className="text-[clamp(0.75rem,0.9vw,0.95rem)] font-semibold uppercase tracking-[0.2em] text-[#080808]/70">
            04 — Our Vision
          </span>
          <h2 className="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase leading-[0.84] tracking-[-0.055em]">
            <MorphingCursor
              text="Future"
              hoverText="Legacy"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#080808"
              revealColor="#C8A15A"
              circleSize={180}
            />
            <br />
            <MorphingCursor
              text="Starts"
              hoverText="Begins"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#080808"
              revealColor="#C8A15A"
              circleSize={180}
            />
            <br />
            <MorphingCursor
              text="Here"
              hoverText="Now"
              textClassName="text-[clamp(3.5rem,8.5vw,9rem)] font-bold uppercase tracking-[-0.055em]"
              circleColor="#080808"
              revealColor="#C8A15A"
              circleSize={180}
            />
          </h2>
          <p className="max-w-[56ch] text-[clamp(1.1rem,1.7vw,1.65rem)] font-normal leading-[1.4]">
            We are building a campus culture where research, innovation, startups, and entrepreneurship become part of every student’s journey.
          </p>
        </div>

        <div className="my-[clamp(1rem,1.8vw,2.25rem)] border-none border-t border-black/25" />

        {/* 3 cols x 2 rows grid with 40-56px gaps */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 md:gap-x-12 md:gap-y-8">
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              Research Culture
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-80">
              Encourage students to investigate meaningful questions and build knowledge through disciplined exploration.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              Innovation Mindset
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.2rem)] leading-[1.5] opacity-80">
              Make experimentation, creative problem-solving, and iteration part of everyday student life.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-80">
              Startup Thinking
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-80">
              Help students understand value, users, sustainability, execution, and responsible growth.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              Open Participation
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-80">
              Students from every discipline should feel welcome to contribute, collaborate, and learn.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.2rem)] font-semibold uppercase tracking-[0.08em]">
              Practical Exposure
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.2rem)] leading-[1.5] opacity-80">
              Programs should connect theory with projects, challenges, events, and real-world problem solving.
            </p>
          </div>
          <div>
            <h3 className="mb-2.5 text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-80">
              Long-Term Impact
            </h3>
            <p className="max-w-[32ch] text-[clamp(0.95rem,1.1vw,1.1rem)] leading-[1.5] opacity-80">
              Build a foundation that continues to support innovation and entrepreneurship across future student generations.
            </p>
          </div>
        </div>

        <div className="my-[clamp(1rem,1.8vw,2.25rem)] border-none border-t border-black/25" />

        <p className="max-w-[56ch] text-[clamp(1.05rem,1.6vw,1.55rem)] font-medium leading-[1.4] opacity-85">
          RISE is not only about forming companies. It is about developing students who can recognize opportunities, lead teams, and create meaningful change.
        </p>
      </FlowSection>
    </>
  );
}

export default RISEStoryScroll;
