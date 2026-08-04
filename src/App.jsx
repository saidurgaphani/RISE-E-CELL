import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ReactLenis, useLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';

import Hero from './components/Hero';
import RISEStoryScroll from './components/RISEStoryScroll';
import RISEHorizontalScroll from './components/RISEHorizontalScroll';
import RISECinematicFooter from './components/RISECinematicFooter';
import AboutPage from './pages/AboutPage';
import EventsPage from './pages/EventsPage';
import TeamPage from './pages/TeamPage';
import ContactPage from './pages/ContactPage';
import JoinPage from './pages/JoinPage';
import { AppleHelloEnglishEffect } from './components/ui/apple-hello-effect';
import Navbar from './components/Navbar';

// Scroll to top automatically on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, lenis]);

  return null;
}

let hasSeenLoading = false;

function HomePage() {
  const [showLoading, setShowLoading] = useState(!hasSeenLoading);
  const lenis = useLenis();

  useEffect(() => {
    if (showLoading) {
      hasSeenLoading = true;
    }
  }, [showLoading]);

  useEffect(() => {
    if (lenis) {
      if (showLoading) {
        lenis.stop();
        document.body.style.overflow = 'hidden';
      } else {
        lenis.start();
        document.body.style.overflow = '';
      }
    }
  }, [lenis, showLoading]);

  return (
    <>
      <AnimatePresence>
        {showLoading && (
          <motion.div
            key="loading"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#080808]"
          >
            <AppleHelloEnglishEffect 
              speed={0.857} 
              onAnimationComplete={() => {
                setTimeout(() => setShowLoading(false), 400); 
              }} 
              className="text-[#C8A15A]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-[#080808] text-gray-100 font-sans antialiased selection:bg-[#c8a15a] selection:text-black">
        <Hero />
        <RISEStoryScroll />
        <RISEHorizontalScroll />
        <RISECinematicFooter />
      </div>
    </>
  );
}

export default function App() {
  const { scrollY } = useScroll();
  // Move the navbar up at half the speed of the scroll (0.5x parallax)
  const y = useTransform(scrollY, (val) => -val * 0.5);

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.13,             // faster catch-up (was 0.1)
        duration: 0.9,          // shorter animation window (was 1.2)
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.3,   // more distance per wheel tick (was 1)
        smoothTouch: false,     // keep mobile touch scrolling native
        touchMultiplier: 2,
      }}
    >
      <Router>
        <ScrollToTop />
        <motion.div 
          style={{ y }} 
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-6 sm:top-8 left-0 right-0 z-[100] pointer-events-none"
        >
          <div className="page-container pointer-events-auto">
            <Navbar />
          </div>
        </motion.div>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/join" element={<JoinPage />} />
        </Routes>
      </Router>
    </ReactLenis>
  );
}
