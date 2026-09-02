import React, { useEffect, useState } from 'react';
import RISECinematicFooter from '../components/RISECinematicFooter';
import Beams from "../components/Beams";
import { PageReveal, ScrollReveal, Parallax } from "../components/ui/motion-system";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export function JoinPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    branchYear: '',
    interest: '',
    message: '',
  });

  const [otherInterest, setOtherInterest] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (e) => {
    const { id, value } = e.target;

    if (id === 'phone') {
      // Strictly allow only numbers and max 10 digits
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, phone: digitsOnly }));
    } else {
      setFormData((prev) => ({ ...prev, [id]: value }));
    }

    if (status === 'error') {
      setStatus('idle');
      setErrorMsg('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Basic Required Validation with Sanitization
    const sanitizedFirstName = formData.firstName.trim().slice(0, 50);
    const sanitizedLastName = formData.lastName.trim().slice(0, 50);
    const sanitizedEmail = formData.email.trim().toLowerCase().slice(0, 100);
    const sanitizedPhone = formData.phone.trim().replace(/\D/g, '').slice(0, 10);
    const sanitizedBranchYear = formData.branchYear.trim().slice(0, 50);
    const sanitizedMessage = formData.message.trim().slice(0, 1500);

    if (
      !sanitizedFirstName ||
      !sanitizedEmail ||
      !sanitizedPhone ||
      !sanitizedBranchYear ||
      !formData.interest ||
      !sanitizedMessage
    ) {
      setErrorMsg('Please fill in all mandatory fields.');
      setStatus('error');
      return;
    }

    // 2. Email Validation: only @gmail.com and @nrcmec.org
    const isAllowedEmail = sanitizedEmail.endsWith('@gmail.com') || sanitizedEmail.endsWith('@nrcmec.org');
    if (!isAllowedEmail) {
      setErrorMsg('Only @gmail.com and @nrcmec.org email addresses are allowed.');
      setStatus('error');
      return;
    }

    // 3. Phone Validation: Exactly 10 digits
    if (sanitizedPhone.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit phone number (numbers only).');
      setStatus('error');
      return;
    }

    // 4. Area of Interest Custom Value Check
    const finalInterest = formData.interest === 'Other' ? otherInterest.trim().slice(0, 100) : formData.interest;
    if (formData.interest === 'Other' && !finalInterest) {
      setErrorMsg('Please specify your area of interest.');
      setStatus('error');
      return;
    }

    const scriptUrl = import.meta.env.VITE_JOIN_FORM_SCRIPT_URL;

    if (!scriptUrl) {
      setErrorMsg('Google Apps Script URL is not configured yet in .env (VITE_JOIN_FORM_SCRIPT_URL).');
      setStatus('error');
      return;
    }

    setStatus('submitting');
    setErrorMsg('');

    try {
      // POST with text/plain prevents Google Apps Script CORS redirect errors
      const response = await fetch(scriptUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          firstName: sanitizedFirstName,
          lastName: sanitizedLastName,
          email: sanitizedEmail,
          phone: sanitizedPhone,
          branchYear: sanitizedBranchYear,
          interest: finalInterest,
          message: sanitizedMessage,
          submittedAt: new Date().toISOString(),
        }),
      });

      const result = await response.json().catch(() => ({ status: 'success' }));

      if (result && result.status === 'error') {
        throw new Error(result.message || 'Submission was not recorded.');
      }

      setStatus('success');
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        branchYear: '',
        interest: '',
        message: '',
      });
      setOtherInterest('');
    } catch (err) {
      console.error('Google Apps Script submission error:', err);
      setErrorMsg(err.message || 'Failed to submit application. Please try again or check your internet connection.');
      setStatus('error');
    }
  };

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
              
              {/* Visible on desktop only */}
              <div className="hidden md:block pt-8 space-y-5">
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
              {status === 'success' ? (
                <div className="p-8 sm:p-10 rounded-2xl bg-[#121212] border border-[#C8A15A]/40 shadow-2xl space-y-5 text-center flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-[#C8A15A]/15 border border-[#C8A15A] flex items-center justify-center text-[#C8A15A]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-extrabold uppercase tracking-tight text-[#EEE9DC]">
                    Application Submitted!
                  </h3>
                  <p className="text-sm text-[#AAA394] max-w-sm leading-relaxed">
                    Thank you for applying to RISE. Our team will review your application and contact you via email or phone regarding the next onboarding steps.
                  </p>
                </div>
              ) : (
                <form className="space-y-6 w-full max-w-md mx-auto md:mx-0" onSubmit={handleSubmit}>
                  {errorMsg && (
                    <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 flex items-start gap-3 text-red-200 text-xs">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="firstName" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">
                        First Name <span className="text-[#C8A15A]">*</span>
                      </label>
                      <input 
                        type="text" 
                        id="firstName" 
                        required
                        maxLength={50}
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="First Name"
                        className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="lastName" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">
                        Last Name
                      </label>
                      <input 
                        type="text" 
                        id="lastName" 
                        maxLength={50}
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="Last Name"
                        className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label htmlFor="email" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">
                        Email <span className="text-[#C8A15A]">*</span>
                      </label>
                      <span className="text-[10px] text-[#AAA394]">@gmail.com or @nrcmec.org</span>
                    </div>
                    <input 
                      type="email" 
                      id="email" 
                      required
                      maxLength={100}
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="student@gmail.com"
                      className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="phone" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">
                        Phone (10-Digit) <span className="text-[#C8A15A]">*</span>
                      </label>
                      <input 
                        type="tel" 
                        id="phone" 
                        required
                        maxLength={10}
                        inputMode="numeric"
                        pattern="[0-9]{10}"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="9876543210"
                        className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="branchYear" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">
                        Branch &amp; Year <span className="text-[#C8A15A]">*</span>
                      </label>
                      <input 
                        type="text" 
                        id="branchYear" 
                        required
                        maxLength={50}
                        value={formData.branchYear}
                        onChange={handleChange}
                        placeholder="e.g. CSE - 2nd Year"
                        className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="interest" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">
                      Area of Interest <span className="text-[#C8A15A]">*</span>
                    </label>
                    <select 
                      id="interest" 
                      required
                      value={formData.interest}
                      onChange={handleChange}
                      className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-[#EEE9DC] focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all appearance-none"
                    >
                      <option value="" disabled className="bg-[#101010] text-[#AAA394]">Select an area</option>
                      <option value="Design and Visuals" className="bg-[#101010] text-white">Design and Visuals</option>
                      <option value="Media and Videography" className="bg-[#101010] text-white">Media and Videography</option>
                      <option value="Video Editing" className="bg-[#101010] text-white">Video Editing</option>
                      {/* Temporarily hidden options
                      <option value="Web Development" className="bg-[#101010] text-white">Web Development</option>
                      <option value="Artificial Intelligence & ML" className="bg-[#101010] text-white">Artificial Intelligence &amp; ML</option>
                      <option value="Robotics & IoT" className="bg-[#101010] text-white">Robotics &amp; IoT</option>
                      <option value="UI/UX Design" className="bg-[#101010] text-white">UI/UX Design</option>
                      <option value="Marketing & Management" className="bg-[#101010] text-white">Marketing &amp; Management</option>
                      <option value="Research & Patents" className="bg-[#101010] text-white">Research &amp; Patents</option>
                      <option value="Startup Incubation" className="bg-[#101010] text-white">Startup Incubation</option>
                      <option value="Other" className="bg-[#101010] text-[#C8A15A] font-semibold">Other (Specify below)</option>
                      */}
                    </select>

                    {formData.interest === 'Other' && (
                      <div className="pt-2 animate-in fade-in slide-in-from-top-1 duration-200">
                        <input 
                          type="text" 
                          id="otherInterest" 
                          required
                          maxLength={100}
                          value={otherInterest}
                          onChange={(e) => setOtherInterest(e.target.value)}
                          placeholder="Please specify your area of interest (e.g. Cybersecurity, Blockchain...)"
                          className="w-full bg-[#141414] border border-[#C8A15A]/40 rounded-xl px-4 py-3 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A] transition-all"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="message" className="text-xs font-bold tracking-widest uppercase text-[#EEE9DC]">
                      Why do you want to join RISE? <span className="text-[#C8A15A]">*</span>
                    </label>
                    <textarea 
                      id="message" 
                      rows="4"
                      required
                      maxLength={1500}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Share your goals, previous projects, or what you want to build with RISE."
                      className="w-full bg-[#101010] border border-white/[0.08] rounded-xl px-4 py-3.5 text-sm text-white placeholder:text-[#AAA394]/50 focus:outline-none focus:border-[#C8A15A]/50 focus:bg-[#141414] transition-all resize-none"
                    ></textarea>
                  </div>

                  <button 
                    type="submit"
                    disabled={status === 'submitting'}
                    className="w-full py-4 mt-4 rounded-xl bg-[#C8A15A] text-[#080808] font-bold text-xs tracking-widest uppercase hover:bg-[#d4af37] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none transition-all shadow-lg shadow-[#C8A15A]/20 flex items-center justify-center gap-2"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <span>Submit Application</span>
                    )}
                  </button>
                </form>
              )}

              {/* Visible on mobile only — positioned below the form */}
              <div className="block md:hidden pt-12 border-t border-white/[0.08] mt-10 space-y-5">
                <h3 className="font-heading text-lg font-bold tracking-wider uppercase text-[#C8A15A]">
                  Why Join RISE?
                </h3>
                <ul className="space-y-4 text-[#AAA394] text-sm">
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
