import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

// -------------------------------------------------------------------------
// 1. RISE THEME STYLES
// -------------------------------------------------------------------------
const STYLES = `
.cinematic-footer-wrapper {
  -webkit-font-smoothing: antialiased;
  --rise-black: #080808;
  --rise-ivory: #eee9dc;
  --rise-muted: #aaa394;
  --rise-gold: #c8a15a;
}

@keyframes footer-breathe {
  0% { transform: translate(-50%, -50%) scale(1); opacity: 0.4; }
  100% { transform: translate(-50%, -50%) scale(1.15); opacity: 0.8; }
}

@keyframes footer-scroll-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

.animate-footer-breathe {
  animation: footer-breathe 8s ease-in-out infinite alternate;
}

.animate-footer-scroll-marquee {
  animation: footer-scroll-marquee 50s linear infinite;
}

.footer-bg-grid {
  background-size: 64px 64px;
  background-image: 
    linear-gradient(to right, rgba(238, 233, 220, 0.025) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(238, 233, 220, 0.025) 1px, transparent 1px);
  mask-image: linear-gradient(to bottom, transparent, black 25%, black 75%, transparent);
  -webkit-mask-image: linear-gradient(to bottom, transparent, black 25%, black 75%, transparent);
}

.footer-aurora {
  background: radial-gradient(
    circle at 50% 50%, 
    rgba(200, 161, 90, 0.15) 0%, 
    rgba(200, 161, 90, 0.03) 45%, 
    transparent 70%
  );
}

.footer-glass-pill {
  background: linear-gradient(145deg, rgba(238,233,220,0.04) 0%, rgba(238,233,220,0.01) 100%);
  box-shadow: 0 10px 30px -10px rgba(0,0,0,0.6), inset 0 1px 1px rgba(238,233,220,0.12);
  border: 1px solid rgba(238,233,220,0.12);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.footer-glass-pill:hover {
  background: linear-gradient(145deg, rgba(200,161,90,0.12) 0%, rgba(200,161,90,0.04) 100%);
  border-color: rgba(200,161,90,0.4);
  color: #EEE9DC;
}

.footer-giant-bg-text {
  font-size: 28vw;
  line-height: 0.75;
  font-weight: 900;
  letter-spacing: -0.05em;
  color: transparent;
  -webkit-text-stroke: 1px rgba(200, 161, 90, 0.12);
  background: linear-gradient(180deg, rgba(200, 161, 90, 0.12) 0%, transparent 60%);
  -webkit-background-clip: text;
  background-clip: text;
}

.footer-text-glow {
  color: #EEE9DC;
  filter: drop-shadow(0px 0px 24px rgba(200, 161, 90, 0.16));
}
`;

// -------------------------------------------------------------------------
// 2. MAGNETIC BUTTON PRIMITIVE
// -------------------------------------------------------------------------
const MagneticButton = React.forwardRef(
  ({ className, children, as: Component = "button", ...props }, forwardedRef) => {
    const localRef = useRef(null);

    useEffect(() => {
      if (typeof window === "undefined") return;
      const element = localRef.current;
      if (!element) return;

      const ctx = gsap.context(() => {
        const handleMouseMove = (e) => {
          if (window.innerWidth < 768) return;
          const rect = element.getBoundingClientRect();
          const h = rect.width / 2;
          const w = rect.height / 2;
          const x = e.clientX - rect.left - h;
          const y = e.clientY - rect.top - w;

          gsap.to(element, {
            x: x * 0.15,
            y: y * 0.15,
            scale: 1.025,
            ease: "power2.out",
            duration: 0.3,
          });
        };

        const handleMouseLeave = () => {
          gsap.to(element, {
            x: 0,
            y: 0,
            scale: 1,
            ease: "power3.out",
            duration: 0.5,
          });
        };

        element.addEventListener("mousemove", handleMouseMove);
        element.addEventListener("mouseleave", handleMouseLeave);

        return () => {
          element.removeEventListener("mousemove", handleMouseMove);
          element.removeEventListener("mouseleave", handleMouseLeave);
        };
      }, element);

      return () => ctx.revert();
    }, []);

    return (
      <Component
        ref={(node) => {
          localRef.current = node;
          if (typeof forwardedRef === "function") forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        className={cn("cursor-pointer select-none", className)}
        {...props}
      >
        {children}
      </Component>
    );
  }
);
MagneticButton.displayName = "MagneticButton";

// -------------------------------------------------------------------------
// 3. RISE MARQUEE CONTENT
// -------------------------------------------------------------------------
const MarqueeItem = () => (
  <div className="flex items-center space-x-12 px-6">
    <span>RESEARCH</span> <span className="text-[#C8A15A]">✦</span>
    <span>INNOVATION</span> <span className="text-[#C8A15A]">✦</span>
    <span>STARTUPS</span> <span className="text-[#C8A15A]">✦</span>
    <span>ENTREPRENEURSHIP</span> <span className="text-[#C8A15A]">✦</span>
    <span>BUILD</span> <span className="text-[#C8A15A]">✦</span>
    <span>LEAD</span> <span className="text-[#C8A15A]">✦</span>
    <span>CREATE</span> <span className="text-[#C8A15A]">✦</span>
    <span>RISE</span> <span className="text-[#C8A15A]">✦</span>
  </div>
);

// -------------------------------------------------------------------------
// 4. MAIN RISE CINEMATIC FOOTER
// -------------------------------------------------------------------------
export function RISECinematicFooter({
  eyebrowBadge = null,
  heading = "Ready to rise?",
  description = "Bring your curiosity, ideas, and willingness to build. Join a student community shaped by research, innovation, collaboration, and entrepreneurship.",
  primaryButtonText = "Join RISE",
  primaryButtonHref = "/join",
  secondaryButtonText = "Explore Events",
  secondaryButtonHref = "/events",
}) {

  const wrapperRef = useRef(null);
  const giantTextRef = useRef(null);
  const headingRef = useRef(null);
  const descriptionRef = useRef(null);
  const buttonsRef = useRef(null);
  const linksRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!wrapperRef.current) return;

    const ctx = gsap.context(() => {
      // Parallax Watermark
      gsap.fromTo(
        giantTextRef.current,
        { y: "10vh", opacity: 0 },
        {
          y: "0vh",
          opacity: 1,
          ease: "power1.out",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top 85%",
            end: "bottom bottom",
            scrub: 1,
          },
        }
      );

      // Staggered Opacity Reveal
      gsap.fromTo(
        [headingRef.current, descriptionRef.current, buttonsRef.current, linksRef.current],
        { opacity: 0 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top 60%",
            end: "bottom bottom",
            scrub: 1,
          },
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      {/* Curtain Reveal Wrapper */}
      <div
        ref={wrapperRef}
        className="relative min-h-[100svh] w-full"
        style={{ clipPath: "polygon(0% 0, 100% 0%, 100% 100%, 0 100%)" }}
      >
        {/* Sticky Viewport Footer */}
        <footer className="fixed bottom-0 left-0 flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#080808] text-[#EEE9DC] cinematic-footer-wrapper pt-20 pb-8">
          {/* Ambient Light & Grid Background */}
          <div className="footer-aurora absolute left-1/2 top-1/2 h-[60vh] w-[80vw] -translate-x-1/2 -translate-y-1/2 animate-footer-breathe rounded-[50%] blur-[90px] pointer-events-none z-0" />
          <div className="footer-bg-grid absolute inset-0 z-0 pointer-events-none" />

          {/* Giant background text */}
          <div
            ref={giantTextRef}
            className="footer-giant-bg-text absolute -bottom-[2vh] left-1/2 -translate-x-1/2 whitespace-nowrap z-0 pointer-events-none select-none"
          >
            RISE
          </div>

          {/* 1. Marquee Banner */}
          <div className="absolute top-8 left-0 w-full overflow-hidden border-y border-[#EEE9DC]/10 bg-[#080808]/85 backdrop-blur-md py-3.5 z-10 -rotate-1 scale-105 shadow-xl">
            <div className="flex w-max animate-footer-scroll-marquee text-xs font-bold tracking-[0.25em] text-[#AAA394] uppercase">
              <MarqueeItem />
              <MarqueeItem />
            </div>
          </div>

          {/* 2. Main Center Content Container */}
          <div className="page-container relative z-10 flex flex-1 flex-col items-center justify-center text-center my-auto pt-20 pb-8">


            <h2
              ref={headingRef}
              className="text-[clamp(3rem,5.5vw,5.5rem)] font-black footer-text-glow tracking-tighter mb-6 text-center leading-[0.95] uppercase"
            >
              {heading}
            </h2>

            <p
              ref={descriptionRef}
              className="max-w-[54ch] text-[clamp(1rem,1.25vw,1.25rem)] leading-[1.65] text-[#AAA394] mb-12"
            >
              {description}
            </p>

            {/* Primary & Secondary Buttons */}
            <div
              ref={buttonsRef}
              className="flex flex-col sm:flex-row items-center gap-6 w-full justify-center mb-16 md:mb-20"
            >
              <MagneticButton
                as={Link}
                to={primaryButtonHref}
                className="group inline-flex min-h-[56px] items-center gap-4 rounded-full bg-[#C8A15A] py-3 pl-8 pr-3 text-sm font-bold text-[#080808] shadow-[0_12px_40px_rgba(200,161,90,0.22)] transition-all duration-300 hover:bg-[#D7B56D]"
              >
                <span className="tracking-wide uppercase">{primaryButtonText}</span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#080808] text-[#EEE9DC] transition-transform duration-300 group-hover:scale-105 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </MagneticButton>

              <MagneticButton
                as={Link}
                to={secondaryButtonHref}
                className="group inline-flex min-h-[56px] items-center gap-3 rounded-full border border-[#EEE9DC]/25 bg-[#181818] px-8 py-4 text-sm font-bold text-[#EEE9DC] shadow-lg transition-all duration-300 hover:border-[#C8A15A]/60 hover:bg-[#242424]"
              >
                <span className="tracking-wide">{secondaryButtonText}</span>
                <ArrowUpRight className="h-4 w-4 text-[#C8A15A] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </MagneticButton>
            </div>

            {/* Navigation Links */}
            <div
              ref={linksRef}
              className="flex flex-wrap justify-center gap-x-10 gap-y-4 w-full pt-8 border-t border-[#EEE9DC]/10 max-w-xl"
            >
              {[
                ["About", "/about"],
                ["Events", "/events"],
                ["Team", "/team"],
                ["Contact", "/contact"],
              ].map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  className="relative text-sm font-medium text-[#AAA394] transition-colors duration-300 after:absolute after:-bottom-2 after:left-0 after:h-px after:w-0 after:bg-[#C8A15A] after:transition-all after:duration-300 hover:text-[#EEE9DC] hover:after:w-full"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          {/* 3. Bottom Credits Bar */}
          <div className="page-container relative z-20 w-full pt-6 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-[#EEE9DC]/10">
            <span className="text-[#AAA394]/70 text-xs font-medium tracking-wide">
              © {new Date().getFullYear()} RISE — NRCM. All rights reserved.
            </span>

            <div className="footer-glass-pill px-6 py-2.5 rounded-full flex items-center gap-2">
              <span className="text-[#C8A15A] text-[10px] font-bold uppercase tracking-[0.16em]">
                Research. Innovate. Build. Rise.
              </span>
            </div>

            <MagneticButton
              as="button"
              onClick={scrollToTop}
              className="w-12 h-12 rounded-full footer-glass-pill flex items-center justify-center text-[#C8A15A] hover:text-[#EEE9DC] group"
              aria-label="Back to top"
            >
              <ArrowUp className="w-5 h-5 transform group-hover:-translate-y-1 transition-transform duration-300" />
            </MagneticButton>
          </div>
        </footer>
      </div>
    </>
  );
}

export const CinematicFooter = RISECinematicFooter;
export default RISECinematicFooter;
