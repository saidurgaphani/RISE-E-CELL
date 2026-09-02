import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion';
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
import NotFoundPage from './pages/NotFoundPage';
import { AppleHelloEnglishEffect } from './components/ui/apple-hello-effect';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';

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
  const [hidden, setHidden] = React.useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious();
    if (latest > previous && latest > 150) {
      setHidden(true); // scrolling down and past 150px
    } else {
      setHidden(false); // scrolling up or at top
    }
  });

  return (
    <ErrorBoundary>
      <ReactLenis
        root
        options={{
          lerp: 0.13,
          duration: 0.9,
          orientation: 'vertical',
          gestureOrientation: 'vertical',
          smoothWheel: true,
          wheelMultiplier: 1.3,
          smoothTouch: false,
          touchMultiplier: 2,
        }}
      >
        <Router>
          <ScrollToTop />
          <motion.div 
            variants={{
              visible: { y: 0, opacity: 1 },
              hidden: { y: "-150%", opacity: 0 }
            }}
            animate={hidden ? "hidden" : "visible"}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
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
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Router>
      </ReactLenis>
    </ErrorBoundary>
  );
}
