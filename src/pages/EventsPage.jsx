import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  MapPin,
  Clock,
  ArrowUpRight,
  Sparkles,
  Search,
  BookOpen,
  Zap,
  Rocket,
  ShieldCheck,
  Code,
  Users,
  Award,
  ChevronRight,
  Filter,
} from "lucide-react";
import RISECinematicFooter from "../components/RISECinematicFooter";
import { PageReveal, ScrollReveal, Parallax } from "../components/ui/motion-system";

// CountUp Component for Numbers Section
function CountUpNumber({ end, suffix = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const increment = end / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [end]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
}

// Upcoming events dataset
const upcomingEventsData = [
  {
    id: 1,
    title: "Innovation Sprint 2026",
    category: "Hackathons",
    date: "AUG 22",
    fullDate: "August 22 - 24, 2026",
    location: "NRCM Campus",
    duration: "48 Hours",
    status: "Registration Open",
    description:
      "A fast-paced prototyping challenge where student teams turn raw ideas into functional MVPs and test core assumptions with live user feedback.",
    tag: "FEATURED",
  },
  {
    id: 2,
    title: "Startup Bootcamp",
    category: "Startups",
    date: "SEP 05",
    fullDate: "September 05, 2026",
    location: "Main Auditorium",
    duration: "1 Day",
    status: "Registration Open",
    description:
      "Master value proposition design, unit economics, customer discovery, and pitch decks with experienced founders and venture advisors.",
    tag: "POPULAR",
  },
  {
    id: 3,
    title: "Research Expo 2026",
    category: "Research",
    date: "SEP 18",
    fullDate: "September 18, 2026",
    location: "Research Center",
    duration: "6 Hours",
    status: "Upcoming",
    description:
      "Showcase student research papers, patents, and scientific prototypes to academic peers, industry leaders, and R&D experts.",
    tag: "ACADEMIC",
  },
  {
    id: 4,
    title: "HackNRC 2026",
    category: "Hackathons",
    date: "OCT 10",
    fullDate: "October 10 - 11, 2026",
    location: "Tech Arena",
    duration: "24 Hours",
    status: "Registration Open",
    description:
      "Our premier 24-hour hackathon focused on AI, sustainability, IoT, and fintech. Compete for ₹1,00,000+ in prizes and mentorship.",
    tag: "FLAGSHIP",
  },
  {
    id: 5,
    title: "Founder Talk Series",
    category: "Entrepreneurship",
    date: "OCT 25",
    fullDate: "October 25, 2026",
    location: "Virtual & Campus",
    duration: "2 Hours",
    status: "Opening Soon",
    description:
      "Candid fireside chats with successful alumni founders sharing lessons on early failures, fundraising, team building, and market execution.",
    tag: "SPEAKER",
  },
  {
    id: 6,
    title: "AI & Deep Tech Workshop",
    category: "Workshops",
    date: "NOV 12",
    fullDate: "November 12, 2026",
    location: "Computer Lab 3",
    duration: "4 Hours",
    status: "Opening Soon",
    description:
      "Hands-on technical workshop on fine-tuning open models, building AI agents, and deploying scalable web applications.",
    tag: "HANDS-ON",
  },
];

// Timeline nodes
const timelineSteps = [
  {
    step: "01",
    title: "Research Workshop",
    subtitle: "Problem Discovery",
    description:
      "Explore real-world challenges, gather empirical evidence, and validate initial problem hypotheses before writing code.",
    icon: Search,
  },
  {
    step: "02",
    title: "Design Thinking",
    subtitle: "Solution Ideation",
    description:
      "Map user journeys, sketch interface wireframes, and refine core feature requirements through collaborative workshops.",
    icon: Zap,
  },
  {
    step: "03",
    title: "Prototype Challenge",
    subtitle: "Rapid Execution",
    description:
      "Build a working MVP during an intensive sprint, leveraging RISE labs, mentorship, and rapid prototyping tools.",
    icon: Code,
  },
  {
    step: "04",
    title: "Pitch Day",
    subtitle: "Venture Review",
    description:
      "Present validated prototypes to a panel of founders, investors, and domain experts for structured feedback.",
    icon: Award,
  },
  {
    step: "05",
    title: "Demo Showcase",
    subtitle: "Public Launch",
    description:
      "Exhibit your project at the annual RISE showcase to recruit teammates, attract early adopters, and secure seed support.",
    icon: Rocket,
  },
];

// Event categories for Bento grid
const eventCategories = [
  {
    title: "Research",
    desc: "Investigate meaningful problems with empirical rigour and curiosity.",
    icon: BookOpen,
    count: "12 Events / Year",
    span: "col-span-1 lg:col-span-2",
  },
  {
    title: "Innovation",
    desc: "Transform observations into practical, scalable solutions.",
    icon: Zap,
    count: "15 Sprints",
    span: "col-span-1",
  },
  {
    title: "Startups",
    desc: "Turn validated ideas into structured, sustainable ventures.",
    icon: Rocket,
    count: "8 Ventures Incubated",
    span: "col-span-1",
  },
  {
    title: "Entrepreneurship",
    desc: "Master unit economics, product strategy, and venture growth.",
    icon: ShieldCheck,
    count: "10 Keynotes",
    span: "col-span-1 lg:col-span-2",
  },
  {
    title: "Hackathons",
    desc: "High-intensity team challenges to build working software fast.",
    icon: Code,
    count: "6 Flagship Hacks",
    span: "col-span-1 lg:col-span-2",
  },
  {
    title: "Workshops",
    desc: "Hands-on technical and business skill-building sessions.",
    icon: Users,
    count: "24 Sessions",
    span: "col-span-1",
  },
];

// Past events
const pastEvents = [
  {
    title: "RISE Innovation Summit 2025",
    year: "2025",
    category: "Summit",
    desc: "400+ student attendees, 12 student startups showcased live on stage.",
  },
  {
    title: "AI & Deep Tech Hackathon",
    year: "2025",
    category: "Hackathon",
    desc: "36 hours of continuous model building, resulting in 18 deployed projects.",
  },
  {
    title: "Venture Pitch Day 2024",
    year: "2024",
    category: "Pitch",
    desc: "8 student teams presented to real angel investors and alumni founders.",
  },
  {
    title: "IPR & Patent Workshop",
    year: "2024",
    category: "Workshop",
    desc: "Guided 30+ students through filing 5 provisional patent applications.",
  },
];

// Gallery images
const galleryItems = [
  {
    title: "Hackathon Night",
    subtitle: "24-Hour Intensive Coding",
    bg: "from-[#1a1814] to-[#0d0c0a]",
  },
  {
    title: "Pitch Arena",
    subtitle: "Founder Presentations",
    bg: "from-[#161618] to-[#080808]",
  },
  {
    title: "Mentorship Hub",
    subtitle: "1-on-1 Strategy Reviews",
    bg: "from-[#1c1914] to-[#101010]",
  },
  {
    title: "Keynote Hall",
    subtitle: "Industry Speaker Sessions",
    bg: "from-[#141414] to-[#0a0a0a]",
  },
];

export default function EventsPage() {
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredEvents =
    activeFilter === "All"
      ? upcomingEventsData
      : upcomingEventsData.filter((ev) => ev.category === activeFilter);

  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] font-sans antialiased selection:bg-[#C8A15A] selection:text-black">
      {/* Navbar Spacer */}
      <div className="h-[104px] w-full" />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 space-y-24 sm:space-y-32 md:space-y-40 pb-24">
        


        {/* ========================================================================= */}
        {/* SECTION 2: UPCOMING EVENTS (HORIZONTAL BLOCKS) */}
        {/* ========================================================================= */}
        <section id="upcoming-events" aria-label="Upcoming Events" className="space-y-10">
          <PageReveal className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 border-b border-white/[0.08] pb-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A]">
                01 — SCHEDULE
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#EEE9DC] mt-2">
                Upcoming Events
              </h2>
            </div>
  
            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {["All", "Workshops", "Hackathons", "Startups", "Research"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all ${
                    activeFilter === cat
                      ? "bg-[#C8A15A] text-[#080808] font-bold"
                      : "bg-[#141414] text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#1c1c1c]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </PageReveal>

          {/* Horizontal Event Blocks */}
          <div className="space-y-4">
            <AnimatePresence mode="wait">
              {filteredEvents.map((event, idx) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="group relative p-6 sm:p-8 rounded-2xl bg-[#101010] border border-white/[0.08] hover:border-[#C8A15A]/40 transition-all duration-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
                >
                  {/* Left Column: Date & Meta */}
                  <div className="flex items-start gap-6 md:w-1/3">
                    <div className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl bg-[#181818] border border-white/5 min-w-[70px] text-center">
                      <span className="text-xs font-bold tracking-widest text-[#C8A15A] uppercase">
                        {event.date.split(" ")[0]}
                      </span>
                      <span className="text-xl font-extrabold text-[#EEE9DC]">
                        {event.date.split(" ")[1]}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded bg-white/5 text-[#C8A15A]">
                          {event.category}
                        </span>
                        <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded text-[#AAA394]">
                          {event.tag}
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-[#EEE9DC] group-hover:text-[#C8A15A] transition-colors">
                        {event.title}
                      </h3>
                      <p className="text-xs text-[#AAA394] flex items-center gap-3 pt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#C8A15A]" />
                          {event.duration}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#C8A15A]" />
                          {event.location}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Middle Column: Description */}
                  <div className="md:w-5/12 text-xs sm:text-sm text-[#AAA394] leading-relaxed">
                    {event.description}
                  </div>

                  {/* Right Column: Status & Register CTA */}
                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-white/5 pt-4 md:pt-0">
                    <span
                      className={`text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full ${
                        event.status === "Registration Open"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-white/5 text-[#AAA394]"
                      }`}
                    >
                      {event.status}
                    </span>

                    <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#EEE9DC]/20 group-hover:border-[#C8A15A] group-hover:bg-[#C8A15A] text-[#EEE9DC] group-hover:text-[#080808] text-xs font-bold tracking-wider uppercase transition-all">
                      Register
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 3: EVENT TIMELINE (VERTICAL REVEAL) */}
        {/* ========================================================================= */}
        <section aria-label="Event Journey Timeline" className="space-y-12">
          <ScrollReveal>
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A]">
                02 — ARCHITECTURE
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#EEE9DC]">
                The Event Cycle
              </h2>
              <p className="text-sm text-[#AAA394]">
                Every RISE event follows a structured progression to ensure maximum learning, prototyping, and outcome validation.
              </p>
            </div>
          </ScrollReveal>

          <div className="relative max-w-4xl mx-auto pt-6">
            {/* Vertical Center Line */}
            <div className="absolute left-6 sm:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-[#C8A15A]/40 via-white/10 to-transparent -translate-x-1/2" />

            <div className="space-y-12 sm:space-y-16 relative">
              {timelineSteps.map((step, idx) => {
                const IconComponent = step.icon;
                const isEven = idx % 2 === 0;

                return (
                  <motion.div
                    key={step.step}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    className={`flex flex-col sm:flex-row items-start ${
                      isEven ? "sm:flex-row-reverse" : ""
                    } gap-8 relative`}
                  >
                    {/* Center Node Bullet */}
                    <div className="absolute left-6 sm:left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#141414] border-2 border-[#C8A15A] flex items-center justify-center text-[#C8A15A] shadow-lg shadow-[#C8A15A]/20 z-10">
                      <IconComponent className="w-4 h-4" />
                    </div>

                    {/* Content Card */}
                    <div
                      className={`w-full sm:w-[calc(50%-3rem)] pl-16 sm:pl-0 ${
                        isEven ? "sm:text-right" : "sm:text-left"
                      }`}
                    >
                      <div className="p-6 rounded-2xl bg-[#101010] border border-white/[0.08] hover:border-[#C8A15A]/30 transition-all space-y-2">
                        <div
                          className={`flex items-center gap-2 text-xs font-bold tracking-widest text-[#C8A15A] uppercase ${
                            isEven ? "sm:justify-end" : "sm:justify-start"
                          }`}
                        >
                          <span>STEP {step.step}</span>
                          <span>•</span>
                          <span className="text-[#AAA394]">{step.subtitle}</span>
                        </div>
                        <h3 className="text-xl font-bold uppercase tracking-tight text-[#EEE9DC]">
                          {step.title}
                        </h3>
                        <p className="text-xs text-[#AAA394] leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    {/* Empty Space on opposite side for symmetry */}
                    <div className="hidden sm:block sm:w-[calc(50%-3rem)]" />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 4: FEATURED EVENT SHOWCASE (KEYNOTE STYLE) */}
        {/* ========================================================================= */}
        <section id="featured-event" aria-label="Featured Event Showcase">
          <ScrollReveal>
            <div className="relative rounded-3xl bg-gradient-to-br from-[#181818] via-[#101010] to-[#080808] border border-[#C8A15A]/30 p-8 sm:p-14 lg:p-20 overflow-hidden shadow-2xl">
              {/* Background Glow Overlay */}
              <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#C8A15A]/10 rounded-full blur-3xl pointer-events-none" />
  
              <div className="relative z-10 space-y-8 max-w-3xl">
  
  
                <div className="space-y-3">
                  <h2 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-[#EEE9DC]">
                    HackNRC 2026
                  </h2>
                  <p className="text-xl sm:text-2xl font-semibold text-[#C8A15A] uppercase tracking-wide">
                    24 Hour Innovation Challenge
                  </p>
                </div>
  
                <p className="text-base sm:text-lg text-[#AAA394] font-normal leading-relaxed max-w-2xl">
                  Learn. Build. Compete. Join 500+ student developers, designers, and innovators to solve critical challenges across AI, sustainability, IoT, and fintech.
                </p>
  
                {/* Stats Ticker inside Card */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-white/10 text-xs uppercase tracking-wider">
                  <div>
                    <span className="block text-2xl font-bold text-[#EEE9DC]">₹1,00,000+</span>
                    <span className="text-[#AAA394]">Prize Pool</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-bold text-[#EEE9DC]">50+ Teams</span>
                    <span className="text-[#AAA394]">Campus Finalists</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-bold text-[#EEE9DC]">Top Mentors</span>
                    <span className="text-[#AAA394]">Industry Leaders</span>
                  </div>
                </div>
  
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button className="px-8 py-4 rounded-full bg-[#C8A15A] text-[#080808] text-xs font-bold uppercase tracking-widest hover:bg-[#d4af37] transition-all shadow-lg shadow-[#C8A15A]/20 flex items-center gap-2">
                    Register Now for HackNRC
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-[#AAA394]">
                    Limited seats • Registration closes Oct 01
                  </span>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 5: EVENT CATEGORIES (BENTO GRID) */}
        {/* ========================================================================= */}
        <section aria-label="Event Categories" className="space-y-10">
          <ScrollReveal>
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A]">
                03 — TAXONOMY
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#EEE9DC] mt-2">
                Event Categories
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {eventCategories.map((cat) => {
              const IconComp = cat.icon;
              return (
                <div
                  key={cat.title}
                  className={`group relative p-8 rounded-2xl bg-[#101010] border border-white/[0.08] hover:border-[#C8A15A]/40 transition-all duration-300 flex flex-col justify-between ${cat.span}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="p-3 rounded-xl bg-[#181818] text-[#C8A15A] group-hover:bg-[#C8A15A] group-hover:text-[#080808] transition-colors">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold tracking-widest text-[#AAA394] uppercase">
                        {cat.count}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold uppercase tracking-tight text-[#EEE9DC] group-hover:text-[#C8A15A] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-[#AAA394] leading-relaxed">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-white/5 flex items-center justify-between text-xs text-[#AAA394] group-hover:text-[#EEE9DC] transition-colors">
                    <span>Explore Track</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 6: PAST EVENTS (MASONRY GRID) */}
        {/* ========================================================================= */}
        <section aria-label="Past Event Archives" className="space-y-10">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-white/[0.08] pb-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A]">
                  04 — ARCHIVE
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#EEE9DC] mt-2">
                  Past Highlights
                </h2>
              </div>
              <span className="text-xs text-[#AAA394]">100% Student Led Outcomes</span>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pastEvents.map((pe) => (
              <div
                key={pe.title}
                className="p-8 rounded-2xl bg-[#101010] border border-white/[0.08] hover:border-[#C8A15A]/30 transition-all space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-white/5 text-[#C8A15A] text-[10px] font-bold tracking-widest uppercase">
                    {pe.category}
                  </span>
                  <span className="text-xs font-mono text-[#AAA394]">{pe.year}</span>
                </div>
                <h3 className="text-2xl font-bold uppercase tracking-tight text-[#EEE9DC]">
                  {pe.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#AAA394] leading-relaxed">
                  {pe.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 7: NUMBERS (ANIMATED COUNTERS) */}
        {/* ========================================================================= */}
        <section aria-label="RISE Event Metrics" className="py-12 border-y border-white/[0.08]">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <div className="text-4xl sm:text-6xl font-extrabold text-[#C8A15A] tracking-tight">
                <CountUpNumber end={50} suffix="+" />
              </div>
              <p className="text-xs uppercase tracking-widest text-[#AAA394]">Events Hosted</p>
            </div>

            <div className="space-y-2">
              <div className="text-4xl sm:text-6xl font-extrabold text-[#EEE9DC] tracking-tight">
                <CountUpNumber end={5000} suffix="+" />
              </div>
              <p className="text-xs uppercase tracking-widest text-[#AAA394]">Participants</p>
            </div>

            <div className="space-y-2">
              <div className="text-4xl sm:text-6xl font-extrabold text-[#C8A15A] tracking-tight">
                <CountUpNumber end={120} suffix="+" />
              </div>
              <p className="text-xs uppercase tracking-widest text-[#AAA394]">Projects Built</p>
            </div>

            <div className="space-y-2">
              <div className="text-4xl sm:text-6xl font-extrabold text-[#EEE9DC] tracking-tight">
                <CountUpNumber end={40} suffix="+" />
              </div>
              <p className="text-xs uppercase tracking-widest text-[#AAA394]">Speakers &amp; Mentors</p>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 8: GALLERY PREVIEW (HORIZONTAL IMAGE STRIP) */}
        {/* ========================================================================= */}
        <section aria-label="Event Gallery Strip" className="space-y-8">
          <ScrollReveal>
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A]">
                05 — IMMERSION
              </span>
              <h2 className="text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#EEE9DC] mt-2">
                Event Gallery
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {galleryItems.map((gi) => (
              <div
                key={gi.title}
                className="group relative h-64 rounded-2xl overflow-hidden bg-gradient-to-b border border-white/[0.08] hover:border-[#C8A15A]/40 transition-all duration-500 p-6 flex flex-col justify-end"
              >
                <div className={`absolute inset-0 bg-gradient-to-b ${gi.bg} opacity-90 group-hover:scale-105 transition-transform duration-700`} />
                <div className="absolute inset-0 bg-[#080808]/40 group-hover:bg-transparent transition-colors" />

                <div className="relative z-10 space-y-1">
                  <span className="text-[10px] font-bold tracking-widest text-[#C8A15A] uppercase">
                    CAMPUS MOMENT
                  </span>
                  <h3 className="text-lg font-bold uppercase text-[#EEE9DC]">
                    {gi.title}
                  </h3>
                  <p className="text-xs text-[#AAA394]">{gi.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* Shared Footer customized exclusively for Events Page */}
      <ScrollReveal>
        <RISECinematicFooter
          eyebrowBadge="BE PART OF RISE"
          heading={
            <>
              DON&apos;T JUST ATTEND.
              <br />
              <span className="text-[#C8A15A]">CREATE. COLLABORATE. LEAD.</span>
            </>
          }
          description="Join upcoming workshops, hackathons, and venture pitch days. Turn your curiosity into practical outcome."
          primaryButtonText="REGISTER NOW"
          primaryButtonHref="/join"
          secondaryButtonText="View Calendar"
          secondaryButtonHref="#upcoming-events"
        />
      </ScrollReveal>
    </div>
  );
}
