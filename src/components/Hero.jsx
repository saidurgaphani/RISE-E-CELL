import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { WordsPullUp } from "./WordsPullUp";
import SideRays from "./ui/SideRays";

const HERO_BTN_STYLES = `
  .hero-cta {
    position: relative;
    overflow: hidden;
  }
  .hero-cta .hero-cta-circle {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 0;
    height: 0;
    border-radius: 50%;
    background: #C8A15A;
    opacity: 0;
    transition: width 0.7s cubic-bezier(0.19,1,0.22,1),
                height 0.7s cubic-bezier(0.19,1,0.22,1),
                opacity 0.5s ease;
    pointer-events: none;
  }
  .hero-cta:hover .hero-cta-circle {
    width: 280px;
    height: 280px;
    opacity: 1;
  }
  .hero-cta .hero-cta-label {
    transition: color 0.5s ease;
  }
  .hero-cta:hover .hero-cta-label {
    color: #080808;
  }
  .hero-cta .hero-cta-icon-wrap {
    transition: background-color 0.5s ease, transform 0.3s ease;
  }
  .hero-cta:hover .hero-cta-icon-wrap {
    background-color: #080808;
    transform: scale(1.05) translateX(2px);
  }
  .hero-cta .hero-cta-icon-wrap svg {
    transition: color 0.5s ease;
  }
  .hero-cta:hover .hero-cta-icon-wrap svg {
    color: #C8A15A;
  }
`;

export default function Hero() {
  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#080808]">
      <style dangerouslySetInnerHTML={{ __html: HERO_BTN_STYLES }} />

      {/* Hero Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src="/hero-bg.png"
          alt="RISE Emblem"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-60 scale-105 transition-transform duration-1000"
        />
        
        <div className="absolute inset-0">
          <SideRays
            speed={0.5}
            rayColor1="#C8A15A"
            rayColor2="#EEE9DC"
            intensity={1.5}
            spread={2}
            origin="top-right"
            tilt={0}
            saturation={1.5}
            blend={0.5}
            falloff={1.6}
            opacity={0.8}
          />
        </div>
        {/* Subtle Dark Vignette & Gradient Overlays for optimal readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/40 to-black/70" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#080808]/30 to-[#080808]/80" />
      </div>

      {/* Page container wrapping hero content */}
      <div className="page-container relative z-10 flex min-h-[100svh] flex-col justify-end pb-8 sm:pb-12 md:pb-16 lg:pb-20">

        {/* Hero content grid */}
        <div className="grid grid-cols-12 items-end gap-8 md:gap-12 lg:gap-16 pt-16 sm:pt-20 md:pt-24">
          <div className="col-span-12 lg:col-span-8">
            <h1
              className="font-medium leading-[0.85] tracking-[-0.07em] text-[28vw] sm:text-[22vw] md:text-[20vw] lg:text-[18vw] xl:text-[17vw]"
              style={{ color: "#eee9dc" }}
            >
              <WordsPullUp text="RISE" showAsterisk />
            </h1>
          </div>

          <div className="col-span-12 flex flex-col gap-6 pb-2 sm:gap-8 lg:col-span-4 lg:pb-6 xl:pb-8">
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                duration: 0.8,
                delay: 0.5,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="max-w-[480px] text-sm leading-[1.6] sm:text-base sm:leading-[1.65] md:text-lg md:leading-[1.6]"
              style={{ color: "#c1baa9" }}
            >
              RISE is the Research, Innovation, Startup &amp; Entrepreneurship
              Cell of Narsimha Reddy Engineering College, created to help
              students explore ideas, build solutions, and grow into future
              innovators and entrepreneurs.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                duration: 0.8,
                delay: 0.7,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="self-start"
            >
              <Link
                to="/join"
                className="hero-cta group inline-flex min-h-[44px] items-center gap-3 rounded-full bg-[#eee9dc] py-2 pl-6 pr-2 text-sm font-bold text-[#080808] shadow-lg sm:min-h-[56px] sm:gap-4 sm:py-3 sm:pl-8 sm:pr-3 sm:text-base active:scale-[0.95] transition-transform"
              >
                {/* Expanding dark circle on hover */}
                <span className="hero-cta-circle" />

                <span className="hero-cta-label relative z-[1] tracking-wide">Join RISE</span>
                <span className="hero-cta-icon-wrap relative z-[1] flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#080808] sm:h-10 sm:w-10">
                  <ArrowRight className="h-4 w-4 text-[#eee9dc]" />
                </span>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
