import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const riseJourneyPanels = [
  {
    id: "research",
    index: "01",
    label: "QUESTION",
    title: "RESEARCH",
    phrase: "Ask better questions.",
    description:
      "Begin with curiosity. Identify meaningful problems, investigate evidence, and understand the people and context behind every challenge.",
    image: "/panels/research.png",
    background: "#101010",
    foreground: "#EEE9DC",
    accent: "#C8A15A",
    border: "rgba(238, 233, 220, 0.15)",
  },
  {
    id: "innovation",
    index: "02",
    label: "EXPERIMENT",
    title: "INNOVATION",
    phrase: "Shape ideas into solutions.",
    description:
      "Turn observations into ideas, test assumptions, build prototypes, and improve solutions through feedback and iteration.",
    image: "/panels/innovation.png",
    background: "#181818",
    foreground: "#EEE9DC",
    accent: "#D7B56D",
    border: "rgba(238, 233, 220, 0.15)",
  },
  {
    id: "startups",
    index: "03",
    label: "BUILD",
    title: "STARTUPS",
    phrase: "Build for the real world.",
    description:
      "Transform validated solutions into structured ventures with a clear purpose, user value, execution plan, and potential for sustainable growth.",
    image: "/panels/startups.png",
    background: "#EEE9DC",
    foreground: "#080808",
    accent: "#080808",
    border: "rgba(8, 8, 8, 0.15)",
  },
  {
    id: "entrepreneurship",
    index: "04",
    label: "LEAD",
    title: "ENTREPRENEURSHIP",
    phrase: "Lead. Create. Rise.",
    description:
      "Develop the confidence to communicate ideas, lead teams, take ownership, manage uncertainty, and create meaningful impact.",
    image: "/panels/entrepreneurship.png",
    background: "#C8A15A",
    foreground: "#080808",
    accent: "#080808",
    border: "rgba(8, 8, 8, 0.2)",
  },
];

/* ─── Panel Image Card Component ───────────────────────────────────────────── */
const PanelImage = ({ panel }) => {
  return (
    <div className="relative group h-full w-full overflow-hidden rounded-2xl border shadow-2xl transition-transform duration-500 hover:scale-[1.02]"
         style={{ borderColor: panel.border }}>
      <img
        src={panel.image}
        alt={panel.title}
        className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
      />
      {/* Subtle glass gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />
    </div>
  );
};

/* ─── Main Component ─────────────────────────────────────────────────────────── */
export function RISEHorizontalScroll() {
  const sectionRef = useRef(null);
  const trackRef   = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile,      setIsMobile]      = useState(false);
  const [activePanel,   setActivePanel]   = useState(0);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 767px)");

    setReducedMotion(motionQuery.matches);
    setIsMobile(mobileQuery.matches);

    const onMotion = (e) => setReducedMotion(e.matches);
    const onMobile = (e) => setIsMobile(e.matches);

    motionQuery.addEventListener("change", onMotion);
    mobileQuery.addEventListener("change", onMobile);
    return () => {
      motionQuery.removeEventListener("change", onMotion);
      mobileQuery.removeEventListener("change", onMobile);
    };
  }, []);

  // Scroll progress across the tall section drives the horizontal track (desktop)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // 4 panels → track is 400vw wide, must travel -300vw = -75% of its own width
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);

  // Track active panel index from scroll progress (for dot indicators on mobile)
  useEffect(() => {
    if (!isMobile) return;
    const unsubscribe = scrollYProgress.on("change", (v) => {
      const panelIndex = Math.round(v * (riseJourneyPanels.length - 1));
      setActivePanel(Math.max(0, Math.min(panelIndex, riseJourneyPanels.length - 1)));
    });
    return unsubscribe;
  }, [isMobile, scrollYProgress]);

  // Convert horizontal swipes to vertical scroll on mobile (so swiping left/right also navigates)
  useEffect(() => {
    if (!isMobile) return;
    const section = sectionRef.current;
    if (!section) return;

    let touchStartX = 0;
    let touchStartY = 0;
    let isHorizontalSwipe = false;

    const onTouchStart = (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      isHorizontalSwipe = false;
    };

    const onTouchMove = (e) => {
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;

      // Determine gesture direction on first significant movement
      if (!isHorizontalSwipe && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        isHorizontalSwipe = true;
      }

      if (isHorizontalSwipe) {
        e.preventDefault();
        // Convert horizontal drag to vertical scroll (inverted: swipe left = scroll down)
        window.scrollBy(0, -dx * 2.5);
        touchStartX = e.touches[0].clientX;
      }
    };

    section.addEventListener("touchstart", onTouchStart, { passive: true });
    section.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      section.removeEventListener("touchstart", onTouchStart);
      section.removeEventListener("touchmove", onTouchMove);
    };
  }, [isMobile]);

  /* ── Reduced-motion fallback ─────────────────────────────────────────────── */
  if (reducedMotion) {
    return (
      <section className="relative w-full py-16" aria-label="RISE journey">
        <div className="page-container flex flex-col gap-12">
          {riseJourneyPanels.map((panel) => (
            <article
              key={panel.id}
              className="flex flex-col gap-6 rounded-3xl p-8 sm:p-12"
              style={{
                backgroundColor: panel.background,
                color: panel.foreground,
                border: `1px solid ${panel.border}`,
              }}
            >
              <div
                className="flex items-center justify-between border-b pb-4"
                style={{ borderColor: panel.border }}
              >
                <span
                  className="text-xs font-semibold uppercase tracking-[0.2em]"
                  style={{ color: panel.accent }}
                >
                  {panel.index} — {panel.label}
                </span>
              </div>
              <h2 className="text-3xl font-bold uppercase tracking-tight sm:text-4xl">
                {panel.title}
              </h2>
              <p className="text-lg font-medium leading-relaxed opacity-90">
                {panel.phrase}
              </p>
              <p className="max-w-[56ch] text-base leading-relaxed opacity-75">
                {panel.description}
              </p>
              <div className="mt-2 h-[220px] w-full sm:h-[280px]">
                <PanelImage panel={panel} />
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  /* ── Scroll-driven horizontal track (desktop + mobile) ───────────────────── */
  return (
    // Tall section creates the scroll budget: one screen per panel
    <section
      ref={sectionRef}
      className="relative w-full"
      style={{ height: `${riseJourneyPanels.length * 100}svh` }}
      aria-label="RISE journey"
    >
      {/* Sticky viewport — stays fixed while the section scrolls behind it */}
      <div className="sticky top-0 flex h-[100svh] w-full overflow-hidden">
        {/* Horizontal track — driven by scroll progress via framer-motion */}
        <motion.ul
          ref={trackRef}
          style={{ x }}
          className="flex h-full w-[400vw]"
        >
          {riseJourneyPanels.map((panel) => (
            <li
              key={panel.id}
              data-horizontal-panel
              className="relative flex h-full w-[100vw] flex-shrink-0 items-center justify-center overflow-hidden"
              style={{
                backgroundColor: panel.background,
                color: panel.foreground,
              }}
            >
              {/* Ambient watermark */}
              <span
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none text-[22vw] font-extrabold uppercase leading-none tracking-tighter opacity-[0.035]"
                style={{ color: panel.foreground }}
              >
                {panel.title.split(" ")[0]}
              </span>

              <div className="page-container relative z-10 flex h-full w-full flex-col justify-between py-12 md:py-16 lg:py-20">
                {/* Top bar */}
                <div
                  className="flex items-center justify-between border-b pb-4"
                  style={{ borderColor: panel.border }}
                >
                  <span
                    className="text-xs font-semibold uppercase tracking-[0.2em]"
                    style={{ color: panel.accent }}
                  >
                    {panel.index} — {panel.label}
                  </span>
                  {/* <span className="text-xs uppercase tracking-[0.15em] opacity-60">
                    RISE Core Pillar
                  </span> */}
                </div>

                {/* Body */}
                <div className="grid grid-cols-12 items-center gap-8 md:gap-12 my-auto">
                  <div className="col-span-12 flex flex-col gap-6 lg:col-span-7">
                    <h2 className="text-[clamp(2.5rem,5.5vw,5.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em]">
                      {panel.title}
                    </h2>
                    <p
                      className="text-[clamp(1.1rem,1.8vw,1.65rem)] font-semibold leading-[1.35]"
                      style={{ color: panel.accent }}
                    >
                      {panel.phrase}
                    </p>
                    <p className="max-w-[56ch] text-[clamp(1rem,1.3vw,1.25rem)] font-normal leading-[1.5] opacity-80">
                      {panel.description}
                    </p>
                  </div>

                  <div className="col-span-12 h-[260px] sm:h-[320px] lg:col-span-5 lg:h-[380px]">
                    <PanelImage panel={panel} />
                  </div>
                </div>

                {/* Footer bar */}
                <div
                  className="flex items-center justify-between border-t pt-4 text-xs opacity-60"
                  style={{ borderColor: panel.border }}
                >
                  {/* Mobile dot indicators */}
                  {isMobile && (
                    <div className="flex items-center gap-2">
                      {riseJourneyPanels.map((_, i) => (
                        <span
                          key={i}
                          className="block rounded-full transition-all duration-300"
                          style={{
                            width: i === activePanel ? 16 : 6,
                            height: 6,
                            backgroundColor: i === activePanel ? panel.accent : panel.foreground,
                            opacity: i === activePanel ? 1 : 0.3,
                          }}
                        />
                      ))}
                    </div>
                  )}
                  <span>Research • Innovation • Startups • Entrepreneurship</span>
                </div>
              </div>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}

export default RISEHorizontalScroll;

