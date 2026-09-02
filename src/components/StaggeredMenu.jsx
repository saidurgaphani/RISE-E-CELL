import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useNavigate } from 'react-router-dom';

/**
 * StaggeredMenu — RISE mobile navigation
 *
 * Tweaked from the React Bits open-source component:
 *   - Uses react-router navigate() instead of raw <a> links
 *   - RISE brand colors (#C8A15A gold, #101010 dark)
 *   - Auto-closes on navigation
 *   - Fixed overlay at z-50 so it sits above all page content
 */
export const StaggeredMenu = ({
  position = 'right',
  colors = ['#1a1711', '#C8A15A'],
  items = [],
  socialItems = [],
  displaySocials = true,
  displayItemNumbering = true,
  className,
  menuButtonColor = '#EEE9DC',
  openMenuButtonColor = '#080808',
  changeMenuColorOnOpen = true,
  accentColor = '#C8A15A',
  closeOnClickAway = true,
  onMenuOpen,
  onMenuClose,
}) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);

  const panelRef = useRef(null);
  const preLayersRef = useRef(null);
  const preLayerElsRef = useRef([]);

  const line1Ref = useRef(null);  // top line
  const line2Ref = useRef(null);  // middle line
  const line3Ref = useRef(null);  // bottom line
  const iconRef = useRef(null);

  const textInnerRef = useRef(null);
  const textWrapRef = useRef(null);
  const [textLines, setTextLines] = useState(['Menu', 'Close']);

  const openTlRef = useRef(null);
  const closeTweenRef = useRef(null);
  const spinTweenRef = useRef(null);
  const textCycleAnimRef = useRef(null);
  const colorTweenRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const busyRef = useRef(false);
  const itemEntranceTweenRef = useRef(null);

  /* ── initial GSAP state ──────────────────────────────────────────────────── */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panel = panelRef.current;
      const preContainer = preLayersRef.current;
      const l1 = line1Ref.current;
      const l2 = line2Ref.current;
      const l3 = line3Ref.current;
      const icon = iconRef.current;
      const textInner = textInnerRef.current;

      if (!panel || !l1 || !l2 || !l3 || !icon || !textInner) return;

      let preLayers = [];
      if (preContainer) {
        preLayers = Array.from(preContainer.querySelectorAll('.sm-prelayer'));
      }
      preLayerElsRef.current = preLayers;

      const offscreen = position === 'left' ? -100 : 100;
      gsap.set([panel, ...preLayers], { xPercent: offscreen, opacity: 1 });
      if (preContainer) gsap.set(preContainer, { xPercent: 0, opacity: 1 });

      // Hamburger: three horizontal lines
      gsap.set(l1, { transformOrigin: '50% 50%', rotate: 0, y: -5, opacity: 1 });
      gsap.set(l2, { transformOrigin: '50% 50%', rotate: 0, y: 0,  opacity: 1 });
      gsap.set(l3, { transformOrigin: '50% 50%', rotate: 0, y: 5,  opacity: 1 });
      gsap.set(icon, { rotate: 0, transformOrigin: '50% 50%' });
      gsap.set(textInner, { yPercent: 0 });

      if (toggleBtnRef.current) gsap.set(toggleBtnRef.current, { color: menuButtonColor });
    });
    return () => ctx.revert();
  }, [menuButtonColor, position]);

  /* ── open timeline builder ───────────────────────────────────────────────── */
  const buildOpenTimeline = useCallback(() => {
    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return null;

    openTlRef.current?.kill();
    closeTweenRef.current?.kill();
    closeTweenRef.current = null;
    itemEntranceTweenRef.current?.kill();

    const itemEls = Array.from(panel.querySelectorAll('.sm-panel-itemLabel'));
    const numberEls = Array.from(panel.querySelectorAll('.sm-panel-list[data-numbering] .sm-panel-item'));
    const socialTitle = panel.querySelector('.sm-socials-title');
    const socialLinks = Array.from(panel.querySelectorAll('.sm-socials-link'));

    const offscreen = position === 'left' ? -100 : 100;

    if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 10 });
    if (numberEls.length) gsap.set(numberEls, { '--sm-num-opacity': 0 });
    if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
    if (socialLinks.length) gsap.set(socialLinks, { y: 25, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    layers.forEach((el, i) => {
      tl.fromTo(el, { xPercent: offscreen }, { xPercent: 0, duration: 0.5, ease: 'power4.out' }, i * 0.07);
    });

    const lastTime = layers.length ? (layers.length - 1) * 0.07 : 0;
    const panelInsertTime = lastTime + (layers.length ? 0.08 : 0);
    const panelDuration = 0.65;

    tl.fromTo(panel, { xPercent: offscreen }, { xPercent: 0, duration: panelDuration, ease: 'power4.out' }, panelInsertTime);

    if (itemEls.length) {
      const itemsStart = panelInsertTime + panelDuration * 0.15;
      tl.to(itemEls, { yPercent: 0, rotate: 0, duration: 1, ease: 'power4.out', stagger: { each: 0.1, from: 'start' } }, itemsStart);
      if (numberEls.length) {
        tl.to(numberEls, { duration: 0.6, ease: 'power2.out', '--sm-num-opacity': 1, stagger: { each: 0.08, from: 'start' } }, itemsStart + 0.1);
      }
    }

    if (socialTitle || socialLinks.length) {
      const socialsStart = panelInsertTime + panelDuration * 0.4;
      if (socialTitle) tl.to(socialTitle, { opacity: 1, duration: 0.5, ease: 'power2.out' }, socialsStart);
      if (socialLinks.length) {
        tl.to(socialLinks, { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: { each: 0.08, from: 'start' }, onComplete: () => gsap.set(socialLinks, { clearProps: 'opacity' }) }, socialsStart + 0.04);
      }
    }

    openTlRef.current = tl;
    return tl;
  }, [position]);

  const playOpen = useCallback(() => {
    if (busyRef.current) return;
    busyRef.current = true;
    const tl = buildOpenTimeline();
    if (tl) {
      tl.eventCallback('onComplete', () => { busyRef.current = false; });
      tl.play(0);
    } else {
      busyRef.current = false;
    }
  }, [buildOpenTimeline]);

  const playClose = useCallback(() => {
    openTlRef.current?.kill();
    openTlRef.current = null;
    itemEntranceTweenRef.current?.kill();

    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return;

    const all = [...layers, panel];
    closeTweenRef.current?.kill();

    const offscreen = position === 'left' ? -100 : 100;

    closeTweenRef.current = gsap.to(all, {
      xPercent: offscreen,
      duration: 0.32,
      ease: 'power3.in',
      overwrite: 'auto',
      onComplete: () => {
        const itemEls = Array.from(panel.querySelectorAll('.sm-panel-itemLabel'));
        if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 10 });
        const numberEls = Array.from(panel.querySelectorAll('.sm-panel-list[data-numbering] .sm-panel-item'));
        if (numberEls.length) gsap.set(numberEls, { '--sm-num-opacity': 0 });
        const socialTitle = panel.querySelector('.sm-socials-title');
        const socialLinks = Array.from(panel.querySelectorAll('.sm-socials-link'));
        if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
        if (socialLinks.length) gsap.set(socialLinks, { y: 25, opacity: 0 });
        busyRef.current = false;
      },
    });
  }, [position]);

  /* ── icon / color / text animations ──────────────────────────────────────── */
  const animateIcon = useCallback((opening) => {
    const icon = iconRef.current;
    const l1 = line1Ref.current;
    const l2 = line2Ref.current;
    const l3 = line3Ref.current;
    if (!icon || !l1 || !l2 || !l3) return;
    spinTweenRef.current?.kill();
    if (opening) {
      // Hamburger → ×
      spinTweenRef.current = gsap.timeline({ defaults: { ease: 'power4.out', duration: 0.5 } })
        .to(l1, { y: 0, rotate: 45 }, 0)
        .to(l2, { opacity: 0, duration: 0.25 }, 0)
        .to(l3, { y: 0, rotate: -45 }, 0);
    } else {
      // × → Hamburger
      spinTweenRef.current = gsap.timeline({ defaults: { ease: 'power3.inOut', duration: 0.35 } })
        .to(l1, { y: -5, rotate: 0 }, 0)
        .to(l2, { opacity: 1, duration: 0.25 }, 0.1)
        .to(l3, { y: 5, rotate: 0 }, 0);
    }
  }, []);

  const animateColor = useCallback((opening) => {
    const btn = toggleBtnRef.current;
    if (!btn) return;
    colorTweenRef.current?.kill();
    if (changeMenuColorOnOpen) {
      const targetColor = opening ? openMenuButtonColor : menuButtonColor;
      colorTweenRef.current = gsap.to(btn, { color: targetColor, delay: 0.18, duration: 0.3, ease: 'power2.out' });
    } else {
      gsap.set(btn, { color: menuButtonColor });
    }
  }, [openMenuButtonColor, menuButtonColor, changeMenuColorOnOpen]);

  React.useEffect(() => {
    if (toggleBtnRef.current) {
      const targetColor = changeMenuColorOnOpen
        ? (openRef.current ? openMenuButtonColor : menuButtonColor)
        : menuButtonColor;
      gsap.set(toggleBtnRef.current, { color: targetColor });
    }
  }, [changeMenuColorOnOpen, menuButtonColor, openMenuButtonColor]);

  const animateText = useCallback((opening) => {
    const inner = textInnerRef.current;
    if (!inner) return;
    textCycleAnimRef.current?.kill();

    const currentLabel = opening ? 'Menu' : 'Close';
    const targetLabel = opening ? 'Close' : 'Menu';
    const cycles = 3;

    const seq = [currentLabel];
    let last = currentLabel;
    for (let i = 0; i < cycles; i++) {
      last = last === 'Menu' ? 'Close' : 'Menu';
      seq.push(last);
    }
    if (last !== targetLabel) seq.push(targetLabel);
    seq.push(targetLabel);

    setTextLines(seq);
    gsap.set(inner, { yPercent: 0 });

    const lineCount = seq.length;
    const finalShift = ((lineCount - 1) / lineCount) * 100;

    textCycleAnimRef.current = gsap.to(inner, {
      yPercent: -finalShift,
      duration: 0.5 + lineCount * 0.07,
      ease: 'power4.out',
    });
  }, []);

  /* ── toggle / close ──────────────────────────────────────────────────────── */
  const toggleMenu = useCallback(() => {
    const target = !openRef.current;
    openRef.current = target;
    setOpen(target);
    if (target) { onMenuOpen?.(); playOpen(); }
    else        { onMenuClose?.(); playClose(); }
    animateIcon(target);
    animateColor(target);
    animateText(target);
  }, [playOpen, playClose, animateIcon, animateColor, animateText, onMenuOpen, onMenuClose]);

  const closeMenu = useCallback(() => {
    if (openRef.current) {
      openRef.current = false;
      setOpen(false);
      onMenuClose?.();
      playClose();
      animateIcon(false);
      animateColor(false);
      animateText(false);
    }
  }, [playClose, animateIcon, animateColor, animateText, onMenuClose]);

  /* ── click-away ──────────────────────────────────────────────────────────── */
  React.useEffect(() => {
    if (!closeOnClickAway || !open) return;
    const handleClickOutside = (event) => {
      if (
        panelRef.current && !panelRef.current.contains(event.target) &&
        toggleBtnRef.current && !toggleBtnRef.current.contains(event.target)
      ) {
        closeMenu();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [closeOnClickAway, open, closeMenu]);

  /* ── item click handler (uses react-router) ──────────────────────────────── */
  const handleItemClick = useCallback((e, link) => {
    e.preventDefault();
    closeMenu();
    // Small delay so close animation starts before route change
    setTimeout(() => navigate(link), 250);
  }, [closeMenu, navigate]);

  /* ── render ──────────────────────────────────────────────────────────────── */
  return (
    <div className="sm-scope fixed top-0 left-0 w-screen h-[100svh] overflow-hidden z-50 pointer-events-none">
      <div
        className={(className ? className + ' ' : '') + 'staggered-menu-wrapper pointer-events-none relative w-full h-full'}
        style={accentColor ? { '--sm-accent': accentColor } : undefined}
        data-position={position}
        data-open={open || undefined}
      >
        {/* Pre-layers */}
        <div ref={preLayersRef} className="sm-prelayers absolute top-0 right-0 bottom-0 pointer-events-none z-[5]" aria-hidden="true">
          {(() => {
            const raw = colors && colors.length ? colors.slice(0, 4) : ['#1e1e22', '#35353c'];
            let arr = [...raw];
            if (arr.length >= 3) arr.splice(Math.floor(arr.length / 2), 1);
            return arr.map((c, i) => (
              <div key={i} className="sm-prelayer absolute top-0 right-0 h-full w-full translate-x-0" style={{ background: c }} />
            ));
          })()}
        </div>

        {/* Toggle button — always pointer-events-auto */}
        <header className="absolute top-0 right-0 flex items-center p-6 sm:p-6 bg-transparent pointer-events-none z-20">
          <button
            ref={toggleBtnRef}
            className="sm-toggle relative inline-flex items-center gap-[0.3rem] bg-transparent border-0 cursor-pointer font-medium leading-none overflow-visible pointer-events-auto"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="staggered-menu-panel"
            onClick={toggleMenu}
            type="button"
          >
            <span
              ref={textWrapRef}
              className="sm-toggle-textWrap relative inline-block h-[1em] overflow-hidden whitespace-nowrap mr-2"
              aria-hidden="true"
            >
              <span ref={textInnerRef} className="sm-toggle-textInner flex flex-col leading-none text-base sm:text-sm tracking-wider font-bold uppercase">
                {textLines.map((l, i) => (
                  <span className="sm-toggle-line block h-[1em] leading-none" key={i}>{l}</span>
                ))}
              </span>
            </span>
            <span ref={iconRef} className="sm-icon relative w-[24px] h-[18px] sm:w-[18px] sm:h-[14px] shrink-0 inline-flex items-center justify-center will-change-transform" aria-hidden="true">
              <span ref={line1Ref} className="absolute left-0 w-full h-[2px] bg-current rounded-[2px] will-change-transform" />
              <span ref={line2Ref} className="absolute left-0 w-full h-[2px] bg-current rounded-[2px] will-change-transform" />
              <span ref={line3Ref} className="absolute left-0 w-full h-[2px] bg-current rounded-[2px] will-change-transform" />
            </span>
          </button>
        </header>

        {/* Panel */}
        <aside
          id="staggered-menu-panel"
          ref={panelRef}
          className="absolute top-0 right-0 h-[100svh] bg-[#EEE9DC] flex flex-col p-[5rem_1.75rem_2rem_1.75rem] sm:p-[6.5rem_2.5rem_2.5rem_2.5rem] overflow-hidden z-10 pointer-events-auto"
          aria-hidden={!open}
        >
          <div className="sm-panel-inner flex-1 flex flex-col justify-between gap-6 min-h-0">
            <ul
              className="sm-panel-list list-none m-0 p-0 flex flex-col justify-between min-h-[50%] sm:min-h-[52%] gap-6 sm:gap-8 lg:gap-9 py-2 sm:py-4"
              role="list"
              data-numbering={displayItemNumbering || undefined}
            >
              {items && items.length ? (
                items.map((it, idx) => (
                  <li className="sm-panel-itemWrap relative overflow-hidden leading-none" key={it.label + idx}>
                    <a
                      className="sm-panel-item relative text-[#080808] font-bold text-[clamp(1.75rem,5.5vw,2.75rem)] sm:text-[3.25rem] cursor-pointer leading-none tracking-[-1.5px] uppercase transition-colors duration-150 ease-linear inline-block no-underline pr-[1.4em] py-1"
                      href={it.link}
                      aria-label={it.ariaLabel}
                      data-index={idx + 1}
                      onClick={(e) => handleItemClick(e, it.link)}
                    >
                      <span className="sm-panel-itemLabel inline-block origin-bottom will-change-transform">
                        {it.label}
                      </span>
                    </a>
                  </li>
                ))
              ) : (
                <li className="sm-panel-itemWrap relative overflow-hidden leading-none" aria-hidden="true">
                  <span className="sm-panel-item relative text-[#080808] font-bold text-[2.5rem] cursor-pointer leading-none tracking-[-1.5px] uppercase inline-block no-underline pr-[1.4em]">
                    <span className="sm-panel-itemLabel inline-block origin-bottom will-change-transform">No items</span>
                  </span>
                </li>
              )}
            </ul>

            {displaySocials && socialItems && socialItems.length > 0 && (
              <div className="sm-socials mt-auto pt-4 sm:pt-8 flex flex-col gap-2 sm:gap-3" aria-label="Social links">
                <h3 className="sm-socials-title m-0 text-sm font-semibold uppercase tracking-widest" style={{ color: accentColor }}>Connect</h3>
                <ul className="sm-socials-list list-none m-0 p-0 flex flex-row items-center gap-4 flex-wrap" role="list">
                  {socialItems.map((s, i) => (
                    <li key={s.label + i} className="sm-socials-item">
                      <a
                        href={s.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sm-socials-link text-base font-medium text-[#080808] no-underline relative inline-block py-[2px] transition-all duration-300 ease-linear hover:text-[#C8A15A]"
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>

      <style>{`
.sm-scope .sm-prelayers { width: clamp(240px, 65vw, 380px); }
.sm-scope .staggered-menu-panel { width: clamp(240px, 65vw, 380px); }
.sm-scope [data-position='left'] .staggered-menu-panel,
.sm-scope [data-position='left'] .sm-prelayers { right: auto; left: 0; }
.sm-scope .sm-prelayer { position: absolute; top: 0; right: 0; height: 100%; width: 100%; }
.sm-scope .sm-panel-list[data-numbering] { counter-reset: smItem; }
.sm-scope .sm-panel-list[data-numbering] .sm-panel-item::after {
  counter-increment: smItem;
  content: counter(smItem, decimal-leading-zero);
  position: absolute; top: 0.15em; right: 1.2em;
  font-size: 14px; font-weight: 400;
  color: var(--sm-accent, #C8A15A);
  letter-spacing: 0; pointer-events: none; user-select: none;
  opacity: var(--sm-num-opacity, 0);
}
.sm-scope .sm-panel-item:hover,
.sm-scope .sm-panel-item:focus-visible { color: var(--sm-accent, #C8A15A); }
.sm-scope .sm-toggle:focus-visible { outline: 2px solid #ffffffaa; outline-offset: 4px; border-radius: 4px; }
.sm-scope .sm-socials-list:hover .sm-socials-link:not(:hover) { opacity: 0.35; }
.sm-scope .sm-socials-link:focus-visible { outline: 2px solid var(--sm-accent, #C8A15A); outline-offset: 3px; }
@media (min-width: 640px) {
  .sm-scope .sm-prelayers,
  .sm-scope .staggered-menu-panel { width: clamp(300px, 45vw, 420px); }
}
      `}</style>
    </div>
  );
};

export default StaggeredMenu;
