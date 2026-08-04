import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { UserCheck } from "lucide-react";

// Inline LinkedIn Icon since lucide-react removed brand icons
const LinkedinIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
    <rect width="4" height="12" x="2" y="9"/>
    <circle cx="4" cy="4" r="2"/>
  </svg>
);
import RISECinematicFooter from "../components/RISECinematicFooter";
import Beams from "../components/Beams";

import { PageReveal, ScrollReveal, Parallax } from "../components/ui/motion-system";

// Helper function to extract initials from name
function getInitials(name) {
  if (!name) return "R";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Leadership Members (Cleaned - names & roles only)
const leadershipMembers = [
  {
    name: "Gurugubelli Harshini Durga",
    role: "Managing Director",
  },
  {
    name: "Bekkanti Sai Charan",
    role: "Executive Director",
  },
];

// Department Sections Roster (Cleaned - names & roles only)
const departmentSections = [
  {
    id: "tech",
    title: "Tech",
    shortDesc: "Architecting web experiences, digital tools, and technical infrastructure.",
    members: [
      { name: "Akula Sai Durga Phani", role: "Tech Lead" },
      { name: "Gujjula Naveen Reddy", role: "Tech Lead" },
      { name: "Varun Kumar Reddy", role: "Tech Lead" },
    ],
  },
  {
    id: "capital",
    title: "Capital",
    shortDesc: "Fueling RISE programs through strategic financial management and sponsor partnerships.",
    members: [
      { name: "Nikhil Kumar", role: "Capital Lead" },
      { name: "Kamineni Akhila", role: "Capital Lead" },
      { name: "Narala Nishanth Reddy", role: "Capital Lead" },
    ],
  },
  {
    id: "brand-strategy",
    title: "Brand Strategy",
    shortDesc: "Crafting a distinctive, high-impact visual and narrative identity for RISE.",
    members: [
      { name: "Dondapati Purvika Hasini", role: "Brand Strategist" },
      { name: "Gollapally Harshitha", role: "Brand Strategist" },
    ],
  },
  {
    id: "operations",
    title: "Operations",
    shortDesc: "Translating vision into seamless on-ground event execution and logistical precision.",
    members: [
      { name: "Sunkara Ashwitha", role: "Operation Lead" },
      { name: "I. Himaja", role: "Operation Lead" },
      { name: "Kappala Nishitha", role: "Operation Lead" },
    ],
  },
  {
    id: "creative-strategy",
    title: "Creative Strategy",
    shortDesc: "Envisioning compelling graphics and visual media that captivate the campus community.",
    members: [
      { name: "Chundi Gowtham", role: "Creative Strategist" },
      { name: "Nagineni Rithika", role: "Creative Strategist" },
    ],
  },
  {
    id: "digital-media",
    title: "Digital Media",
    shortDesc: "Amplifying the RISE mission across digital channels, social platforms, and rich media.",
    members: [
      { name: "Balusu Jyothi Akshay Kumar", role: "Digital Media Lead" },
      { name: "Ponnaganti Dhanush Chowdary", role: "Digital Media Lead" },
      { name: "Dharmanolla Samitha", role: "Digital Media Lead" },
    ],
  },
  {
    id: "information-management",
    title: "Information Management",
    shortDesc: "Maintaining institutional memory, documentation, meeting minutes, and data records.",
    members: [
      { name: "Jujjavarapu Naga Venkata Phaneendra", role: "Information Manager" },
      { name: "Gouthami Macharla", role: "Information Manager" },
      { name: "Mallela Amruthavarshini", role: "Information Manager" },
    ],
  },
];

export default function TeamPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] font-sans antialiased selection:bg-[#C8A15A] selection:text-black flex flex-col justify-between">
      {/* Global Navbar handles navigation */}

      <main className="flex-1">
        
        {/* ========================================================================= */}
        {/* 1. HERO */}
        {/* ========================================================================= */}
        <section aria-label="Team Hero" className="relative pt-16 pb-20 md:pt-24 md:pb-28 border-b border-[#EEE9DC]/10 overflow-hidden">
          {/* Beams Background */}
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
                The people
                <br />
                <span className="text-[#C8A15A]">who build RISE.</span>
              </h1>
              <p className="text-[clamp(1.1rem,1.7vw,1.5rem)] font-normal leading-[1.6] text-[#AAA394] max-w-3xl mt-2">
                A multidisciplinary team of students working together to build a culture of research, innovation, startups, and entrepreneurship at NRCM.
              </p>
            </PageReveal>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 space-y-24 sm:space-y-32 py-24">

        {/* ========================================================================= */}
        {/* 2. LEADERSHIP (CLEANED) */}
        {/* ========================================================================= */}
        <section aria-label="Leadership Team" className="space-y-10">
          <ScrollReveal>
            <div className="border-b border-white/[0.08] pb-6">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A]">
                EXECUTIVE BOARD
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#EEE9DC] mt-2">
                Leadership
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {leadershipMembers.map((member, idx) => (
              <ScrollReveal key={member.name} delay={idx * 0.15}>
                <div
                  className="group relative p-8 sm:p-10 rounded-3xl bg-[#101010] border border-white/[0.08] hover:border-[#C8A15A]/40 transition-all duration-500 shadow-2xl flex items-center gap-6 sm:gap-8 h-full"
                >
                  {/* Circular Photo / Initials Avatar */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-full bg-gradient-to-br from-[#1c1914] to-[#0d0c0a] border-2 border-[#C8A15A]/40 flex items-center justify-center text-2xl font-black tracking-wider text-[#C8A15A] shadow-lg shadow-[#C8A15A]/10 group-hover:scale-105 transition-transform duration-300">
                    {getInitials(member.name)}
                  </div>
  
                  {/* Name & Role */}
                  <div className="space-y-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#C8A15A]/15 border border-[#C8A15A]/30 text-[#C8A15A] text-[10px] sm:text-xs font-bold tracking-widest uppercase">
                      {member.role}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#EEE9DC] group-hover:text-[#C8A15A] transition-colors leading-tight">
                      {member.name}
                    </h3>
                    <div className="pt-2">
                      <a 
                        href={member.linkedin || "#"} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-[#080808]/50 hover:bg-[#181818] hover:border-white/20 transition-all duration-300"
                        onClick={(e) => !member.linkedin && e.preventDefault()}
                      >
                        <LinkedinIcon className="w-3 h-3 text-[#AAA394]" />
                        <span className="text-xs font-medium text-[#AAA394]">LinkedIn</span>
                      </a>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. DEPARTMENT SECTIONS (EDITORIAL SPLIT LAYOUT LIKE REFERENCE) */}
        {/* ========================================================================= */}
        <section aria-label="Department Roster Sections" className="space-y-20 sm:space-y-28">
          {departmentSections.map((dept, idx) => (
            <ScrollReveal key={dept.id}>
              <div
                id={dept.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 pt-10 border-t border-white/[0.08] scroll-mt-28"
              >
                {/* Left Column: Department Name & Short Description */}
                <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-32 h-fit">
                  <span className="text-xs font-mono tracking-widest text-[#C8A15A] uppercase">
                    DEPARTMENT 0{idx + 1}
                  </span>
  
                  <h3 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[#EEE9DC]">
                    {dept.title}
                  </h3>
  
                  <p className="text-sm font-normal text-[#AAA394] leading-relaxed">
                    {dept.shortDesc}
                  </p>
                </div>
  
                {/* Right Column: Member Roster Grid (Circular photo, Name, Role) */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {dept.members.map((member) => (
                    <motion.div
                      key={member.name}
                      whileHover={{ y: -4, scale: 1.02 }}
                      className="group p-6 rounded-2xl bg-[#101010] border border-white/[0.08] hover:border-[#C8A15A]/50 transition-all duration-300 text-center flex flex-col items-center justify-center space-y-3"
                    >
                      {/* Circular Photo / Initials Placeholder */}
                      <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#181818] to-[#0c0c0c] border-2 border-white/10 group-hover:border-[#C8A15A] flex items-center justify-center text-lg font-bold text-[#EEE9DC] group-hover:text-[#C8A15A] shadow-md transition-all duration-300">
                        {getInitials(member.name)}
                        <div className="absolute inset-0 rounded-full bg-[#C8A15A]/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
  
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold uppercase tracking-tight text-[#EEE9DC] group-hover:text-[#C8A15A] transition-colors leading-snug">
                          {member.name}
                        </h4>
                        <p className="text-[11px] font-medium text-[#C8A15A] uppercase tracking-wider pb-2">
                          {member.role}
                        </p>
                        <a 
                          href={member.linkedin || "#"} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-[#080808]/50 hover:bg-[#181818] hover:border-white/20 transition-all duration-300"
                          onClick={(e) => !member.linkedin && e.preventDefault()}
                        >
                          <LinkedinIcon className="w-3 h-3 text-[#AAA394]" />
                          <span className="text-xs font-medium text-[#AAA394]">LinkedIn</span>
                        </a>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </section>

        </div>
      </main>

      {/* Shared Footer customized exclusively for Team Page */}
      <ScrollReveal>
        <RISECinematicFooter
          eyebrowBadge="BUILD THE FUTURE WITH RISE"
          heading={
            <>
              BUILD THE FUTURE
              <br />
              <span className="text-[#C8A15A]">WITH RISE.</span>
            </>
          }
          description="Great communities are built by curious people willing to learn, collaborate, and create impact."
          primaryButtonText="Join RISE"
          primaryButtonHref="/join"
          secondaryButtonText="Contact Us"
          secondaryButtonHref="/contact"
        />
      </ScrollReveal>
    </div>
  );
}
