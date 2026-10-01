import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { verifyPasscode } from '../../lib/blog/api';

export default function StudioGate() {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const refs = useRef([]);
  const navigate = useNavigate();

  // If already authenticated, skip gate
  useEffect(() => {
    if (sessionStorage.getItem('rise_studio_pass')) {
      navigate('/studio', { replace: true });
    }
  }, [navigate]);

  // Auto-submit when all 6 digits are filled
  useEffect(() => {
    if (digits.every((d) => d !== '') && !loading) {
      handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digits]);

  const handleChange = (i, val) => {
    const clean = val.replace(/[^a-zA-Z0-9]/g, '').slice(-1);
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    setError('');
    if (clean && i < 5) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
    if (e.key === 'Enter') handleSubmit();
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6);
    const next = [...digits];
    for (let i = 0; i < paste.length; i++) next[i] = paste[i];
    setDigits(next);
    refs.current[Math.min(paste.length, 5)]?.focus();
    e.preventDefault();
  };

  const handleSubmit = async () => {
    const passcode = digits.join('');
    if (passcode.length < 6) {
      setError('Enter all 6 characters');
      return;
    }
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const ok = await verifyPasscode(passcode);
      if (ok) {
        sessionStorage.setItem('rise_studio_pass', passcode);
        navigate('/studio', { replace: true });
      } else {
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setDigits(['', '', '', '', '', '']);
        setTimeout(() => refs.current[0]?.focus(), 50);
        setError('Incorrect passcode');
      }
    } catch {
      setError('Unable to connect to verification service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#080808] text-[#EEE9DC] selection:bg-[#C8A15A]/20 selection:text-[#EEE9DC] flex items-center justify-center px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm text-center"
      >
        {/* Editorial Brand Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="text-xs font-semibold tracking-[0.25em] text-[#EEE9DC] uppercase">
              RISE
            </span>
            <span className="text-xs text-[#AAA394]/40 font-light">/</span>
            <span className="text-xs font-mono tracking-[0.2em] text-[#AAA394] uppercase">
              STUDIO
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-normal tracking-tight text-[#EEE9DC]">
            Editorial Access
          </h1>
        </div>

        {/* Digit inputs (fully responsive for mobile) */}
        <motion.div
          animate={shake ? { x: [-6, 6, -6, 6, -3, 3, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="flex justify-center items-center gap-1.5 sm:gap-2.5 mb-6 max-w-full"
        >
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              type="text"
              inputMode="text"
              autoComplete="one-time-code"
              maxLength={1}
              value={d}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={i === 0 ? handlePaste : undefined}
              autoFocus={i === 0}
              className={`w-10 h-13 sm:w-11 sm:h-14 text-center text-lg sm:text-xl font-mono font-medium rounded-md border bg-[#101010] text-[#EEE9DC] outline-none transition-colors duration-150 flex-shrink-0 ${
                d
                  ? 'border-[#C8A15A] text-[#EEE9DC]'
                  : 'border-white/[0.08] focus:border-[#C8A15A]/60'
              }`}
            />
          ))}
        </motion.div>

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs font-mono text-red-400 tracking-wide mb-4"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Submit action */}
        <button
          onClick={handleSubmit}
          disabled={loading || digits.join('').length < 6}
          className="w-full py-3.5 rounded-md bg-[#C8A15A] text-[#080808] text-xs font-mono font-bold tracking-widest uppercase transition-colors duration-200 hover:bg-[#d8b068] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <span className="w-3.5 h-3.5 rounded-full border-2 border-[#080808]/40 border-t-[#080808] animate-spin" />
          ) : (
            'AUTHENTICATE'
          )}
        </button>

        {/* Return to public publication */}
        <div className="mt-8">
          <a
            href="/journal"
            className="text-[11px] font-mono text-[#AAA394] hover:text-[#EEE9DC] transition-colors tracking-widest uppercase inline-block py-1"
          >
            ← Public Journal
          </a>
        </div>
      </motion.div>
    </div>
  );
}
