import React from 'react';
import { Card, CardContent, CardHeader } from './card';
import { Avatar, AvatarFallback, AvatarImage } from './avatar';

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
          
          {/* Card 1: Large Featured Testimonial */}
          <Card className="grid grid-rows-[auto_1fr] gap-8 sm:col-span-2 sm:p-6 lg:row-span-2 bg-[#141414] border-[#EEE9DC]/15 hover:border-[#C8A15A]/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#C8A15A]">
                <Sparkles className="w-4 h-4" /> RISE Research &amp; Startup Lead
              </div>
              <Quote className="w-6 h-6 text-[#C8A15A]/40" />
            </CardHeader>
            <CardContent>
              <blockquote className="grid h-full grid-rows-[1fr_auto] gap-6">
                <p className="text-lg md:text-xl font-medium leading-relaxed text-[#EEE9DC]">
                  "RISE completely transformed the way we approach engineering projects. Instead of stopping at classroom theory, the cell gave us the mentorship, workspace, and confidence to turn our ideas into a working startup prototype. It's an extraordinary environment for learning by doing."
                </p>

                <div className="grid grid-cols-[auto_1fr] items-center gap-3.5 pt-4 border-t border-[#EEE9DC]/10">
                  <Avatar className="size-12 border-[#C8A15A]/40">
                    <AvatarImage
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                      alt="Ananya Sharma"
                      loading="lazy"
                    />
                    <AvatarFallback>AS</AvatarFallback>
                  </Avatar>

                  <div>
                    <cite className="text-sm font-bold not-italic text-[#EEE9DC]">Ananya Sharma</cite>
                    <span className="block text-xs text-[#AAA394]">Student Founder, AI Healthcare Project</span>
                  </div>
                </div>
              </blockquote>
            </CardContent>
          </Card>

          {/* Card 2: Wide Testimonial */}
          <Card className="md:col-span-2 bg-[#181818] border-[#EEE9DC]/15 hover:border-[#C8A15A]/50">
            <CardContent className="h-full pt-6">
              <blockquote className="grid h-full grid-rows-[1fr_auto] gap-6">
                <p className="text-base md:text-lg font-medium leading-relaxed text-[#EEE9DC]">
                  "The multidisciplinary hackathons and workshops hosted by RISE opened my eyes to practical innovation. Working alongside peers from different departments helped us solve real campus challenges."
                </p>

                <div className="grid grid-cols-[auto_1fr] items-center gap-3.5 pt-4 border-t border-[#EEE9DC]/10">
                  <Avatar className="size-11">
                    <AvatarImage
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
                      alt="Karthik Verma"
                      loading="lazy"
                    />
                    <AvatarFallback>KV</AvatarFallback>
                  </Avatar>
                  <div>
                    <cite className="text-sm font-bold not-italic text-[#EEE9DC]">Karthik Verma</cite>
                    <span className="block text-xs text-[#AAA394]">Lead Developer &amp; Hackathon Winner</span>
                  </div>
                </div>
              </blockquote>
            </CardContent>
          </Card>

          {/* Card 3: Standard Card */}
          <Card className="bg-[#121212] border-[#EEE9DC]/15 hover:border-[#C8A15A]/50">
            <CardContent className="h-full pt-6">
              <blockquote className="grid h-full grid-rows-[1fr_auto] gap-6">
                <p className="text-sm leading-relaxed text-[#EEE9DC]">
                  "Hands-on mentorship from senior students and faculty gave our team the structure needed to present our research at national innovation forums."
                </p>

                <div className="grid items-center gap-3 [grid-template-columns:auto_1fr] pt-3 border-t border-[#EEE9DC]/10">
                  <Avatar className="size-10">
                    <AvatarImage
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
                      alt="Priya Reddy"
                      loading="lazy"
                    />
                    <AvatarFallback>PR</AvatarFallback>
                  </Avatar>
                  <div>
                    <cite className="text-xs font-bold not-italic text-[#EEE9DC]">Priya Reddy</cite>
                    <span className="block text-[11px] text-[#AAA394]">Research Initiative Member</span>
                  </div>
                </div>
              </blockquote>
            </CardContent>
          </Card>

          {/* Card 4: Gold Accent Card */}
          <Card className="bg-[#141414] border-[#C8A15A]/30 hover:border-[#C8A15A]">
            <CardContent className="h-full pt-6">
              <blockquote className="grid h-full grid-rows-[1fr_auto] gap-6">
                <p className="text-sm leading-relaxed text-[#EEE9DC]">
                  "RISE is not just a student cell; it's a launchpad for future leaders and entrepreneurs who want to build meaningful solutions."
                </p>

                <div className="grid grid-cols-[auto_1fr] items-center gap-3 pt-3 border-t border-[#EEE9DC]/10">
                  <Avatar className="size-10 border-[#C8A15A]/50">
                    <AvatarImage
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
                      alt="Vikram Rao"
                      loading="lazy"
                    />
                    <AvatarFallback>VR</AvatarFallback>
                  </Avatar>
                  <div>
                    <cite className="text-xs font-bold not-italic text-[#EEE9DC]">Vikram Rao</cite>
                    <span className="block text-[11px] text-[#C8A15A]">E-Cell Student Lead</span>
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
