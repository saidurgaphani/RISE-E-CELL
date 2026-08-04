import React, { useEffect } from 'react';
import { cn } from '@/lib/utils';
import RISECinematicFooter from '../components/RISECinematicFooter';
import Beams from "../components/Beams";
import { PageReveal, ScrollReveal, Parallax } from "../components/ui/motion-system";

export function JoinPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] font-sans antialiased selection:bg-[#C8A15A] selection:text-black flex flex-col justify-between">
      {/* Navbar Spacer */}
      <div className="h-[104px] w-full" />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 sm:px-8 lg:px-12 pb-24 relative border-x border-white/[0.08] min-h-[calc(100vh-104px)]">
        {/* Optimized Background */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
          <Parallax depth={0.3}>
            <Beams
              lightColor="#C8A15A"
              bgColor="#080808"
              beamWidth={2}
              beamHeight={12}
              beamNumber={8}
              speed={1.5}
              noiseIntensity={1}
              scale={0.5}
              rotation={10}
            />
          </Parallax>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080808] via-transparent to-[#080808] z-[1]" />
        
        <div className="grid md:grid-cols-2 pt-12 md:pt-20 gap-12 md:gap-0 relative z-10">
          {/* Left Column: Copy */}
          <div className="flex flex-col justify-start md:pr-12 lg:pr-16 md:border-r border-white/[0.08]">
            <PageReveal className="space-y-6" staggerDelay={0.1}>
              <h1 className="text-[clamp(2.75rem,5vw,4.5rem)] font-extrabold uppercase tracking-tight leading-[0.95] text-[#EEE9DC]">
                Join Us
              </h1>
              <p className="text-[#AAA394] text-[clamp(1.1rem,1.5vw,1.25rem)] max-w-md leading-relaxed">
                Become a part of the RISE community. Whether you're passionate about AI, web development, robotics, or design, there's a place for you here to build, learn, and innovate.
              </p>
              
              <div className="pt-8 space-y-5">
                <h3 className="font-heading text-lg font-bold tracking-wider uppercase text-[#C8A15A]">
                  Why Join RISE?
                </h3>
                <ul className="space-y-4 text-[#AAA394] text-sm sm:text-base">
                  <li className="flex items-start gap-3">
                    <span className="text-[#C8A15A] mt-1 font-bold">—</span>
                    <span>Hands-on experience with real-world projects and modern tech stacks.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-[#C8A15A] mt-1 font-bold">—</span>
                    <span>Exclusive access to workshops, hackathons, and guest lectures.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-[#C8A15A] mt-1 font-bold">—</span>
                    <span>Mentorship from experienced seniors and industry professionals.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-[#C8A15A] mt-1 font-bold">—</span>
                    <span>A collaborative environment to turn your ideas into reality.</span>
                  </li>
                </ul>
              </div>
            </PageReveal>
          </div>
          
          {/* Right Column: Form */}
          <div className="flex flex-col justify-start md:pl-12 lg:pl-16">
            <PageReveal delay={0.2} staggerDelay={0.1}>
              <form className="space-y-6 w-full max-w-md mx-auto md:mx-0" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="firstName" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">First Name</label>
                    <input 
                      type="text" 
                      id="firstName" 
                      placeholder="First Name"
                      className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="lastName" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">Last Name</label>
                    <input 
                      type="text" 
                      id="lastName" 
                      placeholder="Last Name"
                      className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="email" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">Email</label>
                  <input 
                    type="email" 
                    id="email" 
                    placeholder="Email"
                    className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="phone" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">Phone Number</label>
                    <input 
                      type="tel" 
                      id="phone" 
                      placeholder="Phone"
                      className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="branchYear" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">Branch & Year</label>
                    <input 
                      type="text" 
                      id="branchYear" 
                      placeholder="e.g. CSE - 2nd Year"
                      className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="interest" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">Area of Interest</label>
                  <select 
                    id="interest" 
                    defaultValue=""
                    className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-[#AAA394] focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all appearance-none"
                  >
                    <option value="" disabled>Select an area</option>
                    <option value="web">Web Development</option>
                    <option value="ai">Artificial Intelligence & ML</option>
                    <option value="robotics">Robotics & IoT</option>
                    <option value="design">UI/UX Design</option>
                    <option value="marketing">Marketing & Management</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="message" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">Why do you want to join RISE?</label>
                  <textarea 
                    id="message" 
                    rows="4"
                    placeholder="Type your message here."
                    className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all resize-none"
                  ></textarea>
                </div>

                <button 
                  type="button"
                  className="w-full py-4 mt-4 rounded-xl bg-[#C8A15A] text-[#080808] font-bold text-xs tracking-widest uppercase hover:bg-[#d4af37] hover:scale-[1.01] active:scale-[0.99] transition-all shadow-lg shadow-[#C8A15A]/20"
                >
                  Submit Application
                </button>
              </form>
            </PageReveal>
          </div>
        </div>
      </main>
      
      <ScrollReveal>
        <RISECinematicFooter 
          eyebrowBadge="APPLICATION"
          heading={
            <>
              READY TO <span className="text-[#C8A15A]">BUILD?</span>
            </>
          }
          description="We are always looking for passionate students to join our community and create something amazing."
        />
      </ScrollReveal>
    </div>
  );
}

export default JoinPage;
