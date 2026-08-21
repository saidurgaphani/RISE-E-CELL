import React from 'react';
import { Card, CardContent, CardHeader } from './card';
import { Avatar, AvatarFallback } from './avatar';
import { Sparkles, Quote } from 'lucide-react';

export default function Testimonials() {
  return (
    <section className="py-20 md:py-28 bg-[#0a0a0a] border-b border-[#EEE9DC]/10 relative overflow-hidden">
      
      {/* Background radial glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(200,161,90,0.05),transparent_70%)]" />

      <div className="mx-auto max-w-7xl space-y-8 px-6 md:space-y-16 relative z-10">
        
        {/* Header */}
        <div className="relative z-10 mx-auto max-w-2xl space-y-4 text-center">
          <h2 className="text-[clamp(2.25rem,4vw,3.5rem)] font-bold uppercase tracking-tight text-[#EEE9DC] leading-[0.98]">
            Built by innovators, <span className="text-[#C8A15A]">driven by community</span>
          </h2>
          <p className="text-sm md:text-base text-[#AAA394] max-w-xl mx-auto leading-relaxed">
            Hear how RISE empowers students at Narsimha Reddy Engineering College to question boldly, build solutions, and develop real-world leadership.
          </p>
        </div>

        {/* Testimonials Bento Grid */}
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4 lg:grid-rows-2">
          
          {/* Card 1: Large Featured Testimonial — Executive Director */}
          <Card className="grid grid-rows-[auto_1fr] gap-8 sm:col-span-2 sm:p-6 lg:row-span-2 bg-[#121212] border-white/[0.08] hover:border-[#C8A15A]/40 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#C8A15A]">
                <Sparkles className="w-4 h-4 text-[#C8A15A]" /> RISE Executive Leadership
              </div>
              <Quote className="w-6 h-6 text-[#C8A15A]/40" />
            </CardHeader>
            <CardContent>
              <blockquote className="grid h-full grid-rows-[1fr_auto] gap-6">
                <p className="text-lg md:text-xl font-medium leading-relaxed text-[#EEE9DC]">
                  "RISE completely transformed the way we approach engineering projects. Instead of stopping at classroom theory, the cell gives students the mentorship, workspace, and confidence to turn raw ideas into working prototypes and sustainable ventures."
                </p>

                <div className="grid grid-cols-[auto_1fr] items-center gap-3.5 pt-4 border-t border-white/[0.08]">
                  <Avatar className="size-12 border border-[#C8A15A]/40 bg-[#181818]">
                    <AvatarFallback className="bg-[#181818] text-[#C8A15A] font-bold text-sm tracking-wider">
                      SC
                    </AvatarFallback>
                  </Avatar>

                  <div>
                    <cite className="text-sm font-bold not-italic text-[#EEE9DC]">Bekkanti Sai Charan</cite>
                    <span className="block text-xs text-[#AAA394]">Executive Director</span>
                  </div>
                </div>
              </blockquote>
            </CardContent>
          </Card>

          {/* Card 2: Wide Testimonial — Managing Director */}
          <Card className="md:col-span-2 bg-[#121212] border-white/[0.08] hover:border-[#C8A15A]/40 transition-colors">
            <CardContent className="h-full pt-6">
              <blockquote className="grid h-full grid-rows-[1fr_auto] gap-6">
                <p className="text-base md:text-lg font-medium leading-relaxed text-[#EEE9DC]">
                  "The multidisciplinary initiatives and hackathons hosted by RISE provide an extraordinary environment for practical innovation. Working together across departments enables us to solve real-world challenges."
                </p>

                <div className="grid grid-cols-[auto_1fr] items-center gap-3.5 pt-4 border-t border-white/[0.08]">
                  <Avatar className="size-11 border border-[#C8A15A]/40 bg-[#181818]">
                    <AvatarFallback className="bg-[#181818] text-[#C8A15A] font-bold text-xs tracking-wider">
                      HD
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <cite className="text-sm font-bold not-italic text-[#EEE9DC]">Gurugubelli Harshini Durga</cite>
                    <span className="block text-xs text-[#AAA394]">Managing Director</span>
                  </div>
                </div>
              </blockquote>
            </CardContent>
          </Card>

          {/* Card 3: Standard Card — Tech Lead */}
          <Card className="bg-[#121212] border-white/[0.08] hover:border-[#C8A15A]/40 transition-colors">
            <CardContent className="h-full pt-6">
              <blockquote className="grid h-full grid-rows-[1fr_auto] gap-6">
                <p className="text-sm leading-relaxed text-[#EEE9DC]">
                  "Hands-on mentorship and structured technical sprints give our builders the guidance needed to engineer scalable software and real-world prototypes."
                </p>

                <div className="grid items-center gap-3 [grid-template-columns:auto_1fr] pt-3 border-t border-white/[0.08]">
                  <Avatar className="size-10 border border-[#C8A15A]/40 bg-[#181818]">
                    <AvatarFallback className="bg-[#181818] text-[#C8A15A] font-bold text-xs tracking-wider">
                      AP
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <cite className="text-xs font-bold not-italic text-[#EEE9DC]">Akula Sai Durga Phani</cite>
                    <span className="block text-[11px] text-[#AAA394]">Tech Lead</span>
                  </div>
                </div>
              </blockquote>
            </CardContent>
          </Card>

          {/* Card 4: Standard Card — Capital Lead */}
          <Card className="bg-[#121212] border-white/[0.08] hover:border-[#C8A15A]/40 transition-colors">
            <CardContent className="h-full pt-6">
              <blockquote className="grid h-full grid-rows-[1fr_auto] gap-6">
                <p className="text-sm leading-relaxed text-[#EEE9DC]">
                  "RISE is not just a student cell; it's a launchpad for future leaders and entrepreneurs who want to build sustainable and impactful solutions."
                </p>

                <div className="grid grid-cols-[auto_1fr] items-center gap-3 pt-3 border-t border-white/[0.08]">
                  <Avatar className="size-10 border border-[#C8A15A]/40 bg-[#181818]">
                    <AvatarFallback className="bg-[#181818] text-[#C8A15A] font-bold text-xs tracking-wider">
                      NK
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <cite className="text-xs font-bold not-italic text-[#EEE9DC]">Nikhil Kumar</cite>
                    <span className="block text-[11px] text-[#AAA394]">Capital Lead</span>
                  </div>
                </div>
              </blockquote>
            </CardContent>
          </Card>

        </div>
      </div>
    </section>
  );
}
