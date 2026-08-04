import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * FlowButton — An animated CTA with a circle-expand reveal on hover.
 *
 * @param {string}  text       – Button label
 * @param {string}  to         – Route path (uses react-router Link)
 * @param {string}  href       – External URL (uses <a>); `to` takes priority
 * @param {string}  variant    – "primary" (gold) | "secondary" (outline) | "light" (cream)
 * @param {string}  className  – Extra wrapper classes
 */
export function FlowButton({
  text = "Join RISE",
  to,
  href,
  variant = "primary",
  className,
}) {
  const variants = {
    primary: {
      border: "#C8A15A99",       // gold border with alpha
      textColor: "#C8A15A",
      circleColor: "#C8A15A",
      arrowColor: "#C8A15A",
      hoverTextColor: "#080808",
      hoverArrowColor: "#080808",
    },
    secondary: {
      border: "rgba(238,233,220,0.25)",
      textColor: "#EEE9DC",
      circleColor: "#EEE9DC",
      arrowColor: "#EEE9DC",
      hoverTextColor: "#080808",
      hoverArrowColor: "#080808",
    },
    light: {
      border: "rgba(8,8,8,0.2)",
      textColor: "#080808",
      circleColor: "#080808",
      arrowColor: "#080808",
      hoverTextColor: "#EEE9DC",
      hoverArrowColor: "#EEE9DC",
    },
  };

  const v = variants[variant] || variants.primary;

  const inner = (
    <>
      {/* Left arrow — slides in on hover */}
      <ArrowRight
        className="flow-btn-arrow-left absolute w-4 h-4 fill-none z-[9] transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        style={{ color: v.arrowColor, left: "-25%" }}
      />

      {/* Label */}
      <span
        className="flow-btn-label relative z-[1] -translate-x-3 transition-all duration-[800ms] ease-out tracking-wide uppercase font-bold text-sm"
      >
        {text}
      </span>

      {/* Expanding circle background */}
      <span
        className="flow-btn-circle absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-[50%] opacity-0 transition-all duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)]"
        style={{ backgroundColor: v.circleColor }}
      />

      {/* Right arrow — slides out on hover */}
      <ArrowRight
        className="flow-btn-arrow-right absolute w-4 h-4 fill-none z-[9] transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        style={{ color: v.arrowColor, right: "16px" }}
      />
    </>
  );

  const sharedClasses = cn(
    "flow-btn group relative inline-flex min-h-[56px] items-center gap-1 overflow-hidden",
    "rounded-full bg-transparent px-8 py-3",
    "cursor-pointer select-none",
    "transition-all duration-[600ms] ease-[cubic-bezier(0.23,1,0.32,1)]",
    "active:scale-[0.95]",
    className
  );

  const sharedStyle = {
    borderWidth: "1.5px",
    borderStyle: "solid",
    borderColor: v.border,
    color: v.textColor,
  };

  // CSS for hover states (injected once)
  const hoverCSS = `
    .flow-btn:hover {
      border-color: transparent !important;
      border-radius: 12px;
    }
    .flow-btn:hover .flow-btn-label {
      transform: translateX(12px);
      color: var(--flow-hover-text);
    }
    .flow-btn:hover .flow-btn-circle {
      width: 220px;
      height: 220px;
      opacity: 1;
    }
    .flow-btn:hover .flow-btn-arrow-left {
      left: 16px;
      color: var(--flow-hover-arrow) !important;
    }
    .flow-btn:hover .flow-btn-arrow-right {
      right: -25%;
      color: var(--flow-hover-arrow) !important;
    }
  `;

  const cssVars = {
    "--flow-hover-text": v.hoverTextColor,
    "--flow-hover-arrow": v.hoverArrowColor,
  };

  const Wrapper = ({ children }) => (
    <>
      <style dangerouslySetInnerHTML={{ __html: hoverCSS }} />
      {children}
    </>
  );

  if (to) {
    return (
      <Wrapper>
        <Link to={to} className={sharedClasses} style={{ ...sharedStyle, ...cssVars }}>
          {inner}
        </Link>
      </Wrapper>
    );
  }

  if (href) {
    return (
      <Wrapper>
        <a href={href} className={sharedClasses} style={{ ...sharedStyle, ...cssVars }}>
          {inner}
        </a>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <button type="button" className={sharedClasses} style={{ ...sharedStyle, ...cssVars }}>
        {inner}
      </button>
    </Wrapper>
  );
}
