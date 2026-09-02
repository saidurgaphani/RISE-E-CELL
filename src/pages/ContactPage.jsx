import React from "react";
import RISECinematicFooter from "../components/RISECinematicFooter";
import { ScrollReveal } from "../components/ui/motion-system";
import { ContactPage as ContactSection } from "../components/ui/contact-page";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] font-sans antialiased selection:bg-[#C8A15A] selection:text-black">
      {/* Navbar Spacer */}
      <div className="h-[104px] w-full" />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <ContactSection />
      </main>

      {/* Shared Footer customized for Contact Page */}
      <ScrollReveal>
        <RISECinematicFooter
          eyebrowBadge="REACH OUT TO RISE"
          heading={
            <>
              LET&apos;S BUILD TOGETHER
              <br />
              <span className="text-[#C8A15A]">WITH RISE.</span>
            </>
          }
          description="Have an idea, project proposal, or feedback? Get in touch with our team today."
          primaryButtonText="Email Us"
          primaryButtonHref="mailto:ecellnrcm@gmail.com"
          secondaryButtonText="Join RISE"
          secondaryButtonHref="/join"
        />
      </ScrollReveal>
    </div>
  );
}
