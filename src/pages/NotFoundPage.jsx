import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import RISECinematicFooter from '../components/RISECinematicFooter';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] font-sans antialiased selection:bg-[#C8A15A] selection:text-black flex flex-col justify-between">
      {/* Navbar Spacer */}
      <div className="h-[104px] w-full" />

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-20 flex flex-col items-center justify-center text-center relative z-10">
        <div className="space-y-6">
          <span className="text-xs font-bold tracking-[0.25em] uppercase text-[#C8A15A] px-4 py-1.5 rounded-full bg-[#C8A15A]/10 border border-[#C8A15A]/30">
            404 ERROR — PAGE NOT FOUND
          </span>

          <h1 className="text-[clamp(4rem,10vw,8rem)] font-black uppercase tracking-tight text-[#EEE9DC] leading-none">
            Lost in <br />
            <span className="text-[#C8A15A]">Space?</span>
          </h1>

          <p className="text-[#AAA394] text-base sm:text-lg max-w-md mx-auto leading-relaxed">
            The page you are looking for might have been moved, renamed, or does not exist. Let's get you back on track.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#C8A15A] px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-[#080808] shadow-lg shadow-[#C8A15A]/20 hover:bg-[#d4af37] transition-all"
            >
              <Home className="w-4 h-4" />
              <span>Back to Homepage</span>
            </Link>

            <button
              onClick={() => window.history.back()}
              type="button"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#141414] border border-white/10 px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-[#EEE9DC] hover:bg-[#1c1c1c] hover:border-[#C8A15A]/40 transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#C8A15A]" />
              <span>Go Back</span>
            </button>
          </div>
        </div>
      </main>

      <RISECinematicFooter />
    </div>
  );
}

export default NotFoundPage;
