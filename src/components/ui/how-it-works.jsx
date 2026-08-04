"use client";

import React from "react";
import { LazyMotion, domAnimation, m } from "motion/react";

const Pin = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path stroke="none" d="M0 0h24v24H0z" fill="none" />
    <path d="M16 3a1 1 0 0 1 .117 1.993l-.117 .007v4.764l1.894 3.789a1 1 0 0 1 .1 .331l.006 .116v2a1 1 0 0 1 -.883 .993l-.117 .007h-4v4a1 1 0 0 1 -1.993 .117l-.007 -.117v-4h-4a1 1 0 0 1 -.993 -.883l-.007 -.117v-2a1 1 0 0 1 .06 -.34l.046 -.107l1.894 -3.791v-4.762a1 1 0 0 1 -.117 -1.993l.117 -.007h8z" />
  </svg>
);

const Card = ({
  number,
  title,
  description,
  className = "",
  rotate = "",
  colors: customColors,
}) => {
  const bgColor = customColors?.bg || "bg-[#141414]";
  const textColor = customColors?.text || "text-[#C8A15A]";
  const borderColor = customColors?.border || "border-[#EEE9DC]/15";

  return (
    <div
      className={`relative w-full md:w-[300px] transition-transform duration-300 hover:z-30 hover:scale-105 ${rotate} ${className}`}
    >
      <div className="bg-[#181818] p-2.5 rounded-[24px] shadow-2xl border border-[#EEE9DC]/10 hover:border-[#C8A15A]/40 transition-colors">
        <Pin className="w-7 h-7 text-[#C8A15A] z-20 mb-3 mx-auto drop-shadow-[0_2px_8px_rgba(200,161,90,0.4)]" />
        <div
          className={`${bgColor} border ${borderColor} rounded-[16px] p-5 h-full flex flex-col relative overflow-hidden`}
        >
          <div className="flex items-center justify-between mb-3 border-b border-[#EEE9DC]/10 pb-2">
            <span className={`${textColor} text-xl font-bold tracking-widest uppercase font-mono`}>
              {number}
            </span>
            <span className="text-[10px] font-semibold tracking-[0.2em] text-[#AAA394] uppercase">
              RISE STAGE
            </span>
          </div>
          <h3 className="text-xl font-bold uppercase text-[#EEE9DC] leading-snug mb-2 tracking-tight">
            {title}
          </h3>
          <p className="text-[#AAA394] text-xs leading-relaxed tracking-normal">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

const DEFAULT_CARD_POSITIONS = [
  { className: "md:absolute md:top-0 md:left-[10%]", rotate: "rotate-3" },
  { className: "md:absolute md:top-[140px] md:right-[10%]", rotate: "-rotate-3" },
  { className: "md:absolute md:top-[420px] md:left-[12%]", rotate: "rotate-3" },
  { className: "md:absolute md:top-[560px] md:right-[12%]", rotate: "-rotate-3" },
];

export default function HowItWorks({
  features,
  className = "",
  stepPositions,
}) {
  const defaultFeatures = [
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
  ];

  const data = features && features.length > 0 ? features : defaultFeatures;
  const positions = stepPositions || DEFAULT_CARD_POSITIONS;

  let height = 900;
  if (data.length === 1) height = 400;
  else if (data.length === 2) height = 450;
  else if (data.length === 3) height = 750;
  else if (data.length === 4) height = 900;
  else height = 1130;

  return (
    <LazyMotion features={domAnimation}>
      <div
        className={`bg-transparent max-md:py-8 md:py-12 px-4 relative ${className}`}
      >
        <div className="max-w-6xl mx-auto relative z-10">
          <div
            className="relative w-full max-w-[1000px] mx-auto flex flex-col space-y-6 md:space-y-0 md:block h-auto md:h-[var(--md-height)]"
            style={{ "--md-height": `${height}px` }}
          >
            {data.length > 1 && (
              <svg
                className="absolute top-0 left-0 w-full h-full pointer-events-none hidden md:block z-0"
                viewBox={`0 0 1000 ${height}`}
                preserveAspectRatio="none"
              >
                {(() => {
                  const pathD = data.reduce((acc, _, index) => {
                    if (index >= data.length - 1) return acc;
                    if (index === 0)
                      return "M 290 150 C 500 150, 550 270, 710 270";
                    if (index === 1)
                      return acc + " C 850 270, 500 350, 290 450";
                    if (index === 2)
                      return acc + " C 290 600, 550 720, 750 720";
                    return acc;
                  }, "");
                  return (
                    <m.path
                      d={pathD}
                      stroke="#C8A15A"
                      className="opacity-40"
                      strokeWidth="2.5"
                      strokeDasharray="8 6"
                      fill="none"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                      initial={{ strokeDashoffset: 0 }}
                      animate={{
                        strokeDashoffset: -140,
                      }}
                      transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  );
                })()}
              </svg>
            )}

            {data.map((step, index) => {
              const position = positions[index % positions.length];

              return (
                <Card
                  key={step.title}
                  number={`0${index + 1}`}
                  title={step.title}
                  description={step.description}
                  colors={step.colors}
                  rotate={position.rotate}
                  className={position.className}
                />
              );
            })}
          </div>
        </div>
      </div>
    </LazyMotion>
  );
}
