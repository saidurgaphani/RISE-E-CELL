import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2, Target, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import RISECinematicFooter from "../components/RISECinematicFooter";
import Testimonials from "../components/ui/testimonials";
import HowItWorks from "../components/ui/how-it-works";
import Beams from "../components/Beams";

import { PageReveal, ScrollReveal, Parallax } from "../components/ui/motion-system";

export default function AboutPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const objectives = [
    { num: "01", title: "Encourage research-oriented thinking" },
    { num: "02", title: "Promote practical innovation" },
    { num: "03", title: "Develop entrepreneurial skills" },
    { num: "04", title: "Support student-led ideas and projects" },
    { num: "05", title: "Create opportunities for collaboration" },
    { num: "06", title: "Build confidence, ownership, and leadership" },
  ];

  const coreValues = [
    {
      title: "Curiosity",
      description: "Questioning assumptions and investigating problems with evidence and a desire to understand deeply.",
    },
    {
      title: "Experimentation",
      description: "Transforming ideas into practical solutions through hands-on testing, prototyping, and iteration.",
    },
    {
      title: "Collaboration",
      description: "Fostering an open, multidisciplinary environment where shared knowledge elevates every project.",
    },
    {
      title: "Ownership",
      description: "Empowering students to take full responsibility for their learning, projects, and outcomes.",
    },
    {
      title: "Integrity",
      description: "Building solutions and conducting research with honesty, transparency, and ethical purpose.",
    },
    {
      title: "Impact",
      description: "Focusing effort on creating real, lasting value for students, the campus, and society.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] font-sans antialiased selection:bg-[#c8a15a] selection:text-black flex flex-col justify-between">
      <main className="flex-1">
        {/* 1. ABOUT HERO SECTION */}
        <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 border-b border-[#EEE9DC]/10 overflow-hidden">
          <div className="absolute inset-0 z-0 pointer-events-none opacity-50">
            <Parallax depth={0.3}>
              <Beams
                lightColor="#C8A15A"
                bgColor="#080808"
                beamWidth={2.5}
                beamHeight={16}
                beamNumber={14}
                speed={1.8}
                noiseIntensity={1.5}
                scale={0.25}
                rotation={12}
              />
            </Parallax>
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#080808]/50 to-[#080808] z-[1]" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:48px_48px] z-[1]" />

          <div className="page-container relative z-10">
            <PageReveal className="flex flex-col gap-6 max-w-4xl" staggerDelay={0.15}>
              <h1 className="text-[clamp(2.75rem,6vw,5.5rem)] font-bold uppercase leading-[0.95] tracking-[-0.04em] text-[#EEE9DC]">
                Where ideas find <span className="text-[#C8A15A]">direction.</span>
              </h1>
              <p className="text-[clamp(1.1rem,1.7vw,1.5rem)] font-normal leading-[1.6] text-[#AAA394] max-w-3xl mt-2">
                RISE is the Research, Innovation, Startup &amp; Entrepreneurship Cell of Narsimha Reddy Engineering College, created to help students explore meaningful problems, develop practical solutions, and grow with the confidence to build and lead.
              </p>
            </PageReveal>
          </div>
        </section>

        {/* 2. OUR STORY SECTION */}
        <ScrollReveal>
          <section className="py-20 md:py-28 border-b border-[#EEE9DC]/10 bg-[#0c0c0c]">
            <div className="page-container">
              <div className="grid grid-cols-12 gap-8 md:gap-16 items-start">
                <div className="col-span-12 lg:col-span-5">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A] block mb-3">
                    01 — OUR ORIGIN
                  </span>
                  <h2 className="text-[clamp(2.25rem,4vw,3.75rem)] font-bold uppercase leading-[1.05] tracking-[-0.03em] text-[#EEE9DC]">
                    Built to make ideas move.
                  </h2>
                </div>
                <div className="col-span-12 lg:col-span-7 flex flex-col justify-center h-full">
                  <p className="text-[clamp(1.1rem,1.5vw,1.4rem)] leading-[1.65] text-[#AAA394] font-normal border-l-2 border-[#C8A15A] pl-6 md:pl-8">
                    RISE began with a simple belief: students should have a place where curiosity can become action. It brings together research, experimentation, collaboration, and entrepreneurial thinking through a student-led ecosystem designed for learning by doing.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* 3. VISION AND MISSION SECTION */}
        <section className="py-20 md:py-28 border-b border-[#EEE9DC]/10 bg-[#101010]">
          <div className="page-container">
            <ScrollReveal>
              <div className="mb-12">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A] block mb-2">
                  02 — GUIDING PRINCIPLES
                </span>
                <h2 className="text-[clamp(2rem,3.5vw,3rem)] font-bold uppercase tracking-tight text-[#EEE9DC]">
                  Vision &amp; Mission
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <ScrollReveal delay={0}>
                <div className="rounded-2xl bg-[#141414] border border-[#EEE9DC]/15 p-8 sm:p-10 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A15A]">
                        OUR VISION
                      </span>
                      <Target className="w-5 h-5 text-[#C8A15A]" />
                    </div>
                    <p className="text-[clamp(1.15rem,1.6vw,1.45rem)] leading-[1.55] text-[#EEE9DC] font-medium">
                      To create a campus culture where research, innovation, startups, and entrepreneurship become part of every student’s journey.
                    </p>
                  </div>
                  <div className="mt-8 pt-6 border-t border-[#EEE9DC]/10 text-xs text-[#AAA394]">
                    Narsimha Reddy Engineering College
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={0.1}>
                <div className="rounded-2xl bg-[#181818] border border-[#EEE9DC]/15 p-8 sm:p-10 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A15A]">
                        OUR MISSION
                      </span>
                      <Compass className="w-5 h-5 text-[#C8A15A]" />
                    </div>
                    <p className="text-[clamp(1.15rem,1.6vw,1.45rem)] leading-[1.55] text-[#EEE9DC] font-medium">
                      To provide students with opportunities, practical exposure, collaborative programs, and a supportive environment that helps them question, experiment, build, communicate, and lead.
                    </p>
                  </div>
                  <div className="mt-8 pt-6 border-t border-[#EEE9DC]/10 text-xs text-[#AAA394]">
                    RISE Student Ecosystem
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* 4. OBJECTIVES SECTION */}
        <section className="py-20 md:py-28 border-b border-[#EEE9DC]/10 bg-[#080808]">
          <div className="page-container">
            <ScrollReveal>
              <div className="mb-14">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A] block mb-2">
                  03 — KEY GOALS
                </span>
                <h2 className="text-[clamp(2rem,3.5vw,3rem)] font-bold uppercase tracking-tight text-[#EEE9DC]">
                  Our Objectives
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {objectives.map((obj, idx) => (
                <ScrollReveal key={idx} delay={idx * 0.08}>
                  <div className="rounded-xl bg-[#111111] border border-[#EEE9DC]/10 p-6 md:p-8 flex flex-col justify-between hover:border-[#C8A15A]/40 transition-colors h-full">
                    <span className="text-xs font-bold text-[#C8A15A] tracking-wider mb-4 block">
                      OBJECTIVE {obj.num}
                    </span>
                    <h3 className="text-lg md:text-xl font-semibold text-[#EEE9DC] leading-snug">
                      {obj.title}
                    </h3>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. CORE VALUES SECTION */}
        <section className="py-20 md:py-28 border-b border-[#EEE9DC]/10 bg-[#0e0e0e]">
          <div className="page-container">
            <ScrollReveal>
              <div className="mb-14">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A] block mb-2">
                  04 — ETHOS
                </span>
                <h2 className="text-[clamp(2rem,3.5vw,3rem)] font-bold uppercase tracking-tight text-[#EEE9DC]">
                  Core Values
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {coreValues.map((val, idx) => (
                <ScrollReveal key={idx} delay={idx * 0.06}>
                  <div className="rounded-xl bg-[#141414] border border-[#EEE9DC]/10 p-7 flex flex-col justify-between h-full hover:border-[#C8A15A]/40 transition-colors">
                    <div>
                      <h3 className="text-xl font-bold uppercase text-[#EEE9DC] tracking-tight mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A]" />
                        {val.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#AAA394]">
                        {val.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6. THE RISE JOURNEY SECTION */}
        <section className="py-20 md:py-28 border-b border-[#EEE9DC]/10 bg-[#0c0c0c] overflow-hidden">
          <div className="page-container">
            <ScrollReveal>
              <div className="mb-12 text-center max-w-2xl mx-auto">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A] block mb-2">
                  05 — PROGRESSION
                </span>
                <h2 className="text-[clamp(2rem,3.5vw,3rem)] font-bold uppercase tracking-tight text-[#EEE9DC]">
                  The RISE Journey
                </h2>
                <p className="text-sm text-[#AAA394] mt-2">
                  Research → Innovation → Startups → Entrepreneurship
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <HowItWorks
                features={[
                  {
                    title: "Research",
                    description:
                      "Identify meaningful problems, investigate evidence, and explore context before jumping into code.",
                  },
                  {
                    title: "Innovation",
                    description:
                      "Experiment with prototypes, validate technical feasibility, and refine models through continuous feedback.",
                  },
                  {
                    title: "Startups",
                    description:
                      "Structure validated projects into sustainable ventures with user value and clear execution plans.",
                  },
                  {
                    title: "Entrepreneurship",
                    description:
                      "Build leadership, master communication, manage uncertainty, and guide teams to create long-term impact.",
                  },
                ]}
              />
            </ScrollReveal>
          </div>
        </section>

        {/* COMMUNITY & TESTIMONIALS SECTION */}
        <ScrollReveal className="relative z-10">
          <Testimonials />
        </ScrollReveal>

      </main>

      <ScrollReveal>
        <RISECinematicFooter
          eyebrowBadge="BE PART OF RISE"
          heading="Your ideas deserve room to grow."
          description="Join a student community built around curiosity, experimentation, collaboration, and meaningful action."
        />
      </ScrollReveal>
    </div>
  );
}
