import React, { useRef, useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";

/**
 * MorphingCursor — A magnetic text-reveal effect.
 *
 * A circle follows the cursor over the text, revealing an alternate
 * "hover" word inside. The circle's background and text colours are
 * fully customisable so it blends with any section theme.
 *
 * @param {string}  text            – the word shown by default
 * @param {string}  [hoverText]     – the word revealed inside the circle (defaults to `text`)
 * @param {string}  [className]     – extra classes on the wrapper
 * @param {string}  [textClassName] – classes for BOTH the base and inner text (font-size etc.)
 * @param {string}  [circleColor]   – background of the reveal circle  (default: #EEE9DC)
 * @param {string}  [revealColor]   – colour of the text inside circle (default: #080808)
 * @param {number}  [circleSize]    – diameter of the reveal circle px  (default: 160)
 */
export function MorphingCursor({
  text = "RISE",
  hoverText,
  className,
  textClassName = "",
  circleColor = "#EEE9DC",
  revealColor = "#080808",
  circleSize = 160,
}) {
  const containerRef = useRef(null);
  const circleRef = useRef(null);
  const innerTextRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const mousePos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef(null);

  // Keep container size in sync for the inner-text positioning
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Smooth animation loop (lerp)
  useEffect(() => {
    const lerp = (start, end, factor) => start + (end - start) * factor;

    const animate = () => {
      currentPos.current.x = lerp(currentPos.current.x, mousePos.current.x, 0.15);
      currentPos.current.y = lerp(currentPos.current.y, mousePos.current.y, 0.15);

      if (circleRef.current) {
        circleRef.current.style.transform = `translate(${currentPos.current.x}px, ${currentPos.current.y}px) translate(-50%, -50%)`;
      }

      if (innerTextRef.current) {
        innerTextRef.current.style.transform = `translate(${-currentPos.current.x}px, ${-currentPos.current.y}px)`;
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mousePos.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  const handleMouseEnter = useCallback((e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mousePos.current = { x, y };
    currentPos.current = { x, y };
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "relative inline-flex items-center justify-center cursor-none select-none",
        className
      )}
    >
      {/* Base text layer */}
      <span className={cn("whitespace-nowrap", textClassName)}>{text}</span>

      {/* Morphing reveal circle */}
      <div
        ref={circleRef}
        className="absolute top-0 left-0 pointer-events-none rounded-full overflow-hidden"
        style={{
          backgroundColor: circleColor,
          width: isHovered ? circleSize : 0,
          height: isHovered ? circleSize : 0,
          transition:
            "width 0.5s cubic-bezier(0.33, 1, 0.68, 1), height 0.5s cubic-bezier(0.33, 1, 0.68, 1)",
          willChange: "transform, width, height",
        }}
      >
        <div
          ref={innerTextRef}
          className="absolute flex items-center justify-center"
          style={{
            width: containerSize.width,
            height: containerSize.height,
            top: "50%",
            left: "50%",
            willChange: "transform",
          }}
        >
          <span
            className={cn("whitespace-nowrap", textClassName)}
            style={{ color: revealColor }}
          >
            {hoverText || text}
          </span>
        </div>
      </div>
    </div>
  );
}
