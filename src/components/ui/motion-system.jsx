import React, { useState, useEffect } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { cn } from "../../lib/utils";

// Detect if we are on a mobile device or if the user prefers reduced motion
export function useMotionPreferences() {
  const prefersReducedMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return { disableMotion: prefersReducedMotion, disableParallax: prefersReducedMotion || isMobile };
}

// -------------------------------------------------------------------------
// PageReveal: For initial page load hero sections
// Wraps children in a staggered entrance animation.
// -------------------------------------------------------------------------
export function PageReveal({ children, className, staggerDelay = 0.1, delay = 0 }) {
  const { disableMotion } = useMotionPreferences();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: delay,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: disableMotion ? 0 : 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } 
    },
  };

  // Convert children to motion elements if they aren't already
  return (
    <motion.div
      className={className}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {React.Children.map(children, (child, index) => {
        if (!React.isValidElement(child)) return child;
        return (
          <motion.div key={index} variants={itemVariants}>
            {child}
          </motion.div>
        );
      })}
    </motion.div>
  );
}

// -------------------------------------------------------------------------
// ScrollReveal: For content that appears as you scroll down
// -------------------------------------------------------------------------
export function ScrollReveal({ children, className, delay = 0, yOffset = 30 }) {
  const { disableMotion } = useMotionPreferences();

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: disableMotion ? 0 : yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

// -------------------------------------------------------------------------
// Parallax: For depth-based background or decorative scrolling
// -------------------------------------------------------------------------
export function Parallax({ children, className, depth = 0.5 }) {
  const { disableParallax } = useMotionPreferences();
  const { scrollY } = useScroll();
  
  // A positive depth moves the element up slower than the scroll, creating a background effect.
  // A negative depth moves the element up faster than the scroll, creating a foreground effect.
  // We limit the effect to ensure it stays subtle.
  const y = useTransform(scrollY, (val) => (disableParallax ? 0 : val * depth));

  return (
    <motion.div style={{ y }} className={cn("transform-gpu", className)}>
      {children}
    </motion.div>
  );
}
