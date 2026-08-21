import React, { useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  MapPin,
  Clock,
  ArrowUpRight,
  Sparkles,
  Trophy,
  Phone,
  CheckCircle2,
  ExternalLink,
  Zap,
  Lightbulb,
  Rocket,
  Award,
  Users,
} from "lucide-react";
import RISECinematicFooter from "../components/RISECinematicFooter";
import { PageReveal, ScrollReveal, Parallax } from "../components/ui/motion-system";

export default function EventsPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const GOOGLE_FORM_URL =
    "https://docs.google.com/forms/d/e/1FAIpQLSeJnEIZUL3nmAiDuK3pXX7jjFrlZ3ZccSO-tmrftsnGYGxiYw/viewform?usp=publish-editor";
  const EUREKA_IITB_URL = "https://www.ecell.in/eureka/";

  const whyParticipate = [
    {
      icon: Lightbulb,
      title: "Showcase Innovation",
      desc: "Present your creative solutions and startup ideas before an expert evaluation panel.",
    },
    {
      icon: Zap,
      title: "Pitching Skills",
      desc: "Develop and refine high-impact pitching, storytelling, and stage presentation skills.",
    },
    {
      icon: Users,
      title: "Expert Mentorship",
      desc: "Connect directly with industry experts, venture leaders, and startup mentors.",
    },
    {
      icon: Award,
      title: "Certificate & Recognition",
      desc: "Earn an official certificate of participation from RISE E-CELL and partners.",
    },
    {
      icon: Rocket,
      title: "Ecosystem Exposure",
      desc: "Gain nationwide visibility and immerse yourself into the collegiate entrepreneurial ecosystem.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] font-sans antialiased selection:bg-[#C8A15A] selection:text-black">
      {/* Navbar Spacer */}
      <div className="h-[96px] sm:h-[104px] w-full" />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-16 sm:space-y-24 md:space-y-28 pb-20 sm:pb-24 overflow-hidden">
        
        {/* ========================================================================= */}
        {/* HERO / FEATURED EVENT BANNER */}
        {/* ========================================================================= */}
        <section aria-label="Featured Event" className="pt-2 sm:pt-6">
          <PageReveal className="space-y-6 sm:space-y-8">
            {/* Header Title with Link Logo */}
            <div className="space-y-2 sm:space-y-4 max-w-4xl">
              <div className="flex items-center gap-3.5 sm:gap-5 flex-wrap">
                <h1 className="text-[clamp(2.25rem,6vw,4.8rem)] font-extrabold uppercase tracking-tight leading-[0.95] text-[#EEE9DC]">
                  Eureka! <span className="text-[#C8A15A]">2K26</span>
                </h1>
                <a
                  href="https://risexeureka.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Visit RISExEureka Portal (https://risexeureka.vercel.app)"
                  aria-label="Visit RISExEureka Portal"
                  className="inline-flex items-center justify-center p-2.5 sm:p-3.5 rounded-full bg-[#141414] border border-[#C8A15A]/40 text-[#C8A15A] hover:bg-[#C8A15A] hover:text-[#080808] hover:scale-110 active:scale-95 transition-all shadow-lg shadow-[#C8A15A]/15 group"
                >
                  <ExternalLink className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:scale-110" />
                </a>
              </div>
              <p className="text-[#AAA394] text-sm sm:text-lg md:text-xl font-normal leading-relaxed">
                Startup Pitching Competition | <span className="text-[#EEE9DC] font-semibold">RISE E-CELL × IIT Bombay × NRCM</span>
              </p>
            </div>

            {/* Event Graphic Banner Card with seamless Alpha Mask Fade */}
            <div 
              className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-white p-3 sm:p-6 md:p-8 flex items-center justify-center group transition-all duration-300 shadow-2xl"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 1) 60%, rgba(0, 0, 0, 0) 100%)',
                maskImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 1) 60%, rgba(0, 0, 0, 0) 100%)',
              }}
            >
              <img
                src="/eureka-banner.png"
                alt="E-Cell IIT Bombay Eureka! Road to Enterprise 2026"
                className="w-full h-auto max-h-[320px] sm:max-h-[400px] object-contain object-center transition-transform duration-500 group-hover:scale-[1.01]"
              />
            </div>

            {/* Quick Meta Cards Bar (2x2 on mobile, 4 columns on desktop) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 pt-1">
              <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-[#101010] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
                <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-[#C8A15A]/15 border border-[#C8A15A]/30 flex items-center justify-center text-[#C8A15A] shrink-0">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-widest text-[#AAA394] block leading-tight truncate">Last Date</span>
                  <p className="text-xs sm:text-sm font-extrabold text-[#EEE9DC] mt-0.5">23 Aug 2026</p>
                </div>
              </div>

              <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-[#101010] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
                <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-[#C8A15A]/15 border border-[#C8A15A]/30 flex items-center justify-center text-[#C8A15A] shrink-0">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-widest text-[#AAA394] block leading-tight truncate">Venue</span>
                  <p className="text-xs sm:text-sm font-extrabold text-[#EEE9DC] mt-0.5">NRCM IT Park</p>
                </div>
              </div>

              <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-[#101010] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
                <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-[#C8A15A]/15 border border-[#C8A15A]/30 flex items-center justify-center text-[#C8A15A] shrink-0">
                  <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-widest text-[#AAA394] block leading-tight truncate">Zonal Qualifier</span>
                  <p className="text-xs sm:text-sm font-extrabold text-[#EEE9DC] mt-0.5">IIT Bombay</p>
                </div>
              </div>

              <div className="p-3 sm:p-5 rounded-xl sm:rounded-2xl bg-[#101010] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
                <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-[#C8A15A]/15 border border-[#C8A15A]/30 flex items-center justify-center text-[#C8A15A] shrink-0">
                  <Rocket className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-widest text-[#AAA394] block leading-tight truncate">Format</span>
                  <p className="text-xs sm:text-sm font-extrabold text-[#EEE9DC] mt-0.5">Idea Pitching</p>
                </div>
              </div>
            </div>

            {/* Main Action CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
              <a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-7 py-3.5 sm:py-4 rounded-full bg-[#C8A15A] text-[#080808] font-bold text-xs tracking-widest uppercase hover:bg-[#d4af37] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-[#C8A15A]/25 flex items-center justify-center gap-2"
              >
                <span>Register Now (Google Form)</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <a
                href={EUREKA_IITB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-7 py-3.5 sm:py-4 rounded-full border border-white/[0.15] bg-[#101010] text-[#EEE9DC] hover:border-[#C8A15A] hover:text-[#C8A15A] font-bold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2"
              >
                <span>Eureka! IIT Bombay Details</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </PageReveal>
        </section>

        {/* ========================================================================= */}
        {/* OPPORTUNITY & ABOUT SECTION */}
        {/* ========================================================================= */}
        <section aria-label="Event Overview" className="space-y-8 sm:space-y-12">
          <ScrollReveal>
            <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
              
              {/* Left Column: Description */}
              <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl bg-[#101010] border border-white/[0.08] space-y-6 flex flex-col justify-between">
                <div className="space-y-3 sm:space-y-4">
                  <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A]">
                    THE CHALLENGE
                  </span>
                  <h2 className="text-xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-tight text-[#EEE9DC]">
                    Pitch. Validate. Rise.
                  </h2>
                  <p className="text-[#AAA394] text-xs sm:text-sm md:text-base leading-relaxed">
                    Have an innovative idea? Here’s your chance to pitch it, prove it, and turn it into impact!
                  </p>
                  <p className="text-[#AAA394] text-xs sm:text-sm md:text-base leading-relaxed">
                    <strong className="text-[#EEE9DC]">EUREKA! 2K26</strong> invites aspiring entrepreneurs, innovators, and problem-solvers to showcase their creative startup ideas. Don’t wait for the perfect idea—start with a problem, think differently, and pitch your solution!
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 border-t border-white/[0.08] text-center">
                  <div className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-[#141414]">
                    <span className="block text-sm sm:text-base md:text-xl font-bold text-[#EEE9DC]">🎤 Present</span>
                    <span className="text-[9px] sm:text-[10px] text-[#AAA394] uppercase tracking-wider block mt-0.5">Your Idea</span>
                  </div>
                  <div className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-[#141414]">
                    <span className="block text-sm sm:text-base md:text-xl font-bold text-[#EEE9DC]">💡 Showcase</span>
                    <span className="text-[9px] sm:text-[10px] text-[#AAA394] uppercase tracking-wider block mt-0.5">Innovation</span>
                  </div>
                  <div className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-[#141414]">
                    <span className="block text-sm sm:text-base md:text-xl font-bold text-[#EEE9DC]">🚀 Launch</span>
                    <span className="text-[9px] sm:text-[10px] text-[#AAA394] uppercase tracking-wider block mt-0.5">Venture</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Zonal Competition Highlight Card */}
              <div className="lg:col-span-5 p-6 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#181818] via-[#121212] to-[#0a0a0a] border border-[#C8A15A]/40 shadow-2xl relative overflow-hidden flex flex-col justify-between space-y-6">
                <div className="absolute top-0 right-0 w-48 h-48 bg-[#C8A15A]/10 rounded-full blur-3xl pointer-events-none" />
                
                <div className="space-y-3 sm:space-y-4 relative z-10">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#C8A15A] text-[#080808] flex items-center justify-center font-bold">
                    <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <h3 className="text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#EEE9DC]">
                    Exciting Zonal Opportunity!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#AAA394] leading-relaxed">
                    Top participants from the campus pitching round will get an exclusive opportunity to participate in the prestigious <span className="text-[#C8A15A] font-semibold">Zonal Competition conducted by E-Cell IIT Bombay</span> in Delhi, Bengaluru, or Mumbai.
                  </p>
                </div>

                <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-black/40 border border-white/5 space-y-2 text-xs relative z-10">
                  <div className="flex items-center gap-2 text-[#EEE9DC]">
                    <CheckCircle2 className="w-4 h-4 text-[#C8A15A] shrink-0" />
                    <span>Direct pathway to E-Cell IIT Bombay Zonals</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#EEE9DC]">
                    <CheckCircle2 className="w-4 h-4 text-[#C8A15A] shrink-0" />
                    <span>Opportunity to pitch at Delhi, Bengaluru, or Mumbai</span>
                  </div>
                </div>
              </div>

            </div>
          </ScrollReveal>
        </section>

        {/* ========================================================================= */}
        {/* WHY PARTICIPATE SECTION */}
        {/* ========================================================================= */}
        <section aria-label="Why Participate" className="space-y-6 sm:space-y-10">
          <ScrollReveal>
            <div className="space-y-1 sm:space-y-2">
              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A]">
                BENEFITS &amp; GAINS
              </span>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight text-[#EEE9DC]">
                Why Participate?
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {whyParticipate.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.title}
                  className={`p-6 sm:p-8 rounded-2xl bg-[#101010] border border-white/[0.08] hover:border-[#C8A15A]/40 transition-all duration-300 space-y-3 sm:space-y-4 ${
                    idx === 0 ? "sm:col-span-2 lg:col-span-1" : ""
                  }`}
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#181818] border border-white/5 flex items-center justify-center text-[#C8A15A]">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold uppercase tracking-tight text-[#EEE9DC]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#AAA394] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}

            {/* Quick Pitch Callout in Grid */}
            <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#1c1810] to-[#101010] border border-[#C8A15A]/30 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="text-[10px] font-bold tracking-widest text-[#C8A15A] uppercase">
                  READY TO PITCH?
                </span>
                <h3 className="text-base sm:text-lg font-bold uppercase text-[#EEE9DC]">
                  Your Idea. Your Pitch. Your Moment.
                </h3>
                <p className="text-xs text-[#AAA394] leading-relaxed">
                  Registration closes strictly on 23rd August 2026. Submit your entry early to secure your spot.
                </p>
              </div>
              <a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-bold text-[#C8A15A] hover:text-white uppercase tracking-wider pt-2"
              >
                <span>Fill Google Form</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CONTACT & COORDINATORS */}
        {/* ========================================================================= */}
        <section aria-label="Event Coordinators & Contact" className="space-y-6 sm:space-y-8">
          <ScrollReveal>
            <div className="p-6 sm:p-10 md:p-12 rounded-2xl sm:rounded-3xl bg-[#101010] border border-white/[0.08] flex flex-col md:flex-row justify-between items-start md:items-center gap-6 sm:gap-8">
              <div className="space-y-2">
                <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A15A]">
                  HAVE QUESTIONS?
                </span>
                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#EEE9DC]">
                  Get In Touch With Organizers
                </h3>
                <p className="text-xs sm:text-sm text-[#AAA394] max-w-lg leading-relaxed">
                  Reach out directly to the event leads for queries regarding pitch format, team size, or registration.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full md:w-auto">
                <a
                  href="tel:9491551089"
                  className="px-5 sm:px-6 py-3.5 rounded-xl bg-[#181818] border border-white/10 hover:border-[#C8A15A] text-xs font-mono font-bold tracking-wider text-[#EEE9DC] hover:text-[#C8A15A] transition-all flex items-center justify-center gap-2.5"
                >
                  <Phone className="w-4 h-4 text-[#C8A15A]" />
                  <span>+91 9491551089</span>
                </a>

                <a
                  href="tel:9052403679"
                  className="px-5 sm:px-6 py-3.5 rounded-xl bg-[#181818] border border-white/10 hover:border-[#C8A15A] text-xs font-mono font-bold tracking-wider text-[#EEE9DC] hover:text-[#C8A15A] transition-all flex items-center justify-center gap-2.5"
                >
                  <Phone className="w-4 h-4 text-[#C8A15A]" />
                  <span>+91 9052403679</span>
                </a>
              </div>
            </div>
          </ScrollReveal>
        </section>

      </main>

      {/* Shared Footer customized exclusively for Events Page */}
      <ScrollReveal>
        <RISECinematicFooter
          eyebrowBadge="EUREKA! 2K26"
          heading={
            <>
              YOUR IDEA. YOUR PITCH.
              <br />
              <span className="text-[#C8A15A]">YOUR MOMENT.</span>
            </>
          }
          description="EUREKA! 2K26 — Startup Pitching Competition by RISE E-CELL × IIT Bombay × NRCM. Registration closes 23rd August 2026."
          primaryButtonText="REGISTER NOW"
          primaryButtonHref={GOOGLE_FORM_URL}
          secondaryButtonText="Eureka! Details"
          secondaryButtonHref={EUREKA_IITB_URL}
        />
      </ScrollReveal>
    </div>
  );
}
