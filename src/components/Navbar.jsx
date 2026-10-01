import React from "react";
import { Link, useLocation } from "react-router-dom";
import StaggeredMenu from "./StaggeredMenu";

const navItems = [
  { label: "About", to: "/about" },
  { label: "Events", to: "/events" },
  { label: "Team", to: "/team" },
  { label: "Journal", to: "/journal" },
  { label: "Contact", to: "/contact" },
];

// Menu items shaped for StaggeredMenu
const mobileMenuItems = [
  { label: "Home", ariaLabel: "Go to home page", link: "/" },
  { label: "About", ariaLabel: "Learn about RISE", link: "/about" },
  { label: "Events", ariaLabel: "View RISE events", link: "/events" },
  { label: "Team", ariaLabel: "Meet the team", link: "/team" },
  { label: "Journal", ariaLabel: "Read the RISE journal", link: "/journal" },
  { label: "Contact", ariaLabel: "Get in touch", link: "/contact" },
];

const mobileSocialItems = [
  { label: "Instagram", link: "https://instagram.com" },
  { label: "LinkedIn", link: "https://linkedin.com" },
];

export default function Navbar() {
  const location = useLocation();

  return (
    <>
      {/* ── Desktop pill nav ──────────────────────────────────── */}
      <nav className="hidden md:flex justify-center w-full">
        <div className="flex items-center gap-6 rounded-full border border-white/[0.08] bg-[#080808]/90 px-6 py-3 backdrop-blur-md sm:gap-9 sm:px-10 sm:py-4 md:gap-11 md:px-14 lg:gap-14 lg:px-16">
          <Link
            to="/"
            className="inline-flex items-center text-xs font-bold tracking-[0.1em] text-[#eee9dc] hover:text-[#c8a15a] transition-colors"
          >
            RISE
          </Link>
          <div className="h-3.5 w-px bg-white/10" />
          <div className="flex items-center gap-5 sm:gap-7 md:gap-9">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`inline-flex min-h-[44px] items-center text-[11px] font-medium tracking-[0.06em] transition-colors duration-200 sm:min-h-0 sm:text-xs md:text-[13px] ${
                    isActive
                      ? "text-[#c8a15a] font-semibold"
                      : "text-[#c1baa9] hover:text-[#eee9dc]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* ── Mobile staggered menu ─────────────────────────────── */}
      <div className="md:hidden">
        <StaggeredMenu
          position="right"
          items={mobileMenuItems}
          socialItems={mobileSocialItems}
          displaySocials={true}
          displayItemNumbering={true}
          menuButtonColor="#EEE9DC"
          openMenuButtonColor="#080808"
          changeMenuColorOnOpen={true}
          colors={["#1a1711", "#C8A15A"]}
          accentColor="#C8A15A"
        />
      </div>
    </>
  );
}
