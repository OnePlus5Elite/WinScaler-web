"use client";

import { useEffect } from "react";

const SELECTOR = [
  ".btn",
  ".header-cta",
  ".chip",
  ".connect-tabs button",
  ".compare-toggle",
  ".code-copy",
  ".pagination button",
  ".profile-button",
  ".menu-toggle",
  ".reaction-btn",
  ".brand-mark",
  ".hero-mini-stats span",
  ".floating-score",
  ".connect-endpoint",
  ".mobile-tabs a",
].join(", ");

const FILTER_ID = "winscaler-liquid-lens";

function ensureSvgFilter() {
  if (document.getElementById(FILTER_ID)) return;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `
  <defs>
    <filter id="${FILTER_ID}" x="-10%" y="-20%" width="120%" height="140%" color-interpolation-filters="sRGB">
      <feTurbulence id="${FILTER_ID}-turb" type="fractalNoise" baseFrequency="0.012 0.016" numOctaves="2" seed="2" result="noise">
        <animate attributeName="baseFrequency" dur="8s" values="0.012 0.016;0.016 0.012;0.010 0.018;0.012 0.016" repeatCount="indefinite" />
      </feTurbulence>
      <feGaussianBlur in="noise" stdDeviation="0.6" result="softNoise" />
      <feDisplacementMap id="${FILTER_ID}-disp" in="SourceGraphic" in2="softNoise" scale="0" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>`;
  document.body.appendChild(svg);
}

function setDisplacement(scale: number) {
  const disp = document.getElementById(`${FILTER_ID}-disp`);
  if (disp) disp.setAttribute("scale", scale.toFixed(2));
}

function setVars(el: HTMLElement, e: PointerEvent) {
  const r = el.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  const px = r.width ? x / r.width : 0.5;
  const py = r.height ? y / r.height : 0.5;
  el.style.setProperty("--mx", `${x.toFixed(1)}px`);
  el.style.setProperty("--my", `${y.toFixed(1)}px`);
  el.style.setProperty("--px", px.toFixed(4));
  el.style.setProperty("--py", py.toFixed(4));
  const dx = (px - 0.5) * 2;
  const dy = (py - 0.5) * 2;
  const dist = Math.min(1, Math.sqrt(dx * dx + dy * dy));
  const stretchX = 1 + Math.abs(dx) * 0.055 + dist * 0.01;
  const stretchY = 1 + Math.abs(dy) * 0.055 + dist * 0.01;
  const skewX = -dy * 3.2;
  const skewY = dx * 3.2;
  el.style.setProperty("--stretch-x", stretchX.toFixed(4));
  el.style.setProperty("--stretch-y", stretchY.toFixed(4));
  el.style.setProperty("--skew-x", `${skewX.toFixed(2)}deg`);
  el.style.setProperty("--skew-y", `${skewY.toFixed(2)}deg`);
  el.style.setProperty("--lift-x", `${(dx * 4).toFixed(2)}px`);
  el.style.setProperty("--lift-y", `${(dy * 2.5 - 1.5).toFixed(2)}px`);
  // move transform origin toward pointer for "liquid" pull
  el.style.transformOrigin = `${(px * 100).toFixed(2)}% ${(py * 100).toFixed(2)}%`;
}

function closestTarget(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest(SELECTOR);
  return el instanceof HTMLElement ? el : null;
}

export function LiquidFX() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    ensureSvgFilter();

    let active: HTMLElement | null = null;
    let hovered: HTMLElement | null = null;
    let raf = 0;
    let targetScale = 0;
    let currentScale = 0;

    const animate = () => {
      currentScale += (targetScale - currentScale) * 0.18;
      setDisplacement(currentScale);
      if (Math.abs(targetScale - currentScale) > 0.05 || targetScale > 0) {
        raf = window.requestAnimationFrame(animate);
      } else {
        currentScale = 0;
        setDisplacement(0);
        raf = 0;
      }
    };

    const ensureAnim = () => {
      if (!raf) raf = window.requestAnimationFrame(animate);
    };

    const onPointerOver = (e: PointerEvent) => {
      const el = closestTarget(e.target);
      if (!el) return;
      hovered = el;
      setVars(el, e);
      el.classList.add("is-hovered");
      targetScale = active ? 10 : 5;
      ensureAnim();
    };

    const onPointerMove = (e: PointerEvent) => {
      const el = closestTarget(e.target);
      if (el) {
        hovered = el;
        setVars(el, e);
        el.classList.add("is-hovered");
      }
      if (active) {
        setVars(active, e);
        targetScale = 12;
        ensureAnim();
      }
    };

    const onPointerOut = (e: PointerEvent) => {
      const el = closestTarget(e.target);
      if (!el) return;
      const related = e.relatedTarget;
      if (related instanceof Node && el.contains(related)) return;
      if (el !== active) {
        el.classList.remove("is-hovered");
        el.style.transformOrigin = "50% 50%";
        el.style.setProperty("--px", "0.5");
        el.style.setProperty("--py", "0.5");
        el.style.setProperty("--stretch-x", "1");
        el.style.setProperty("--stretch-y", "1");
        el.style.setProperty("--skew-x", "0deg");
        el.style.setProperty("--skew-y", "0deg");
        el.style.setProperty("--lift-x", "0px");
        el.style.setProperty("--lift-y", "0px");
      }
      if (hovered === el) hovered = null;
      if (!active && !hovered) {
        targetScale = 0;
        ensureAnim();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const el = closestTarget(e.target);
      if (!el) return;
      active = el;
      setVars(el, e);
      el.classList.add("is-pressed");
      el.classList.remove("is-released");
      const r = el.getBoundingClientRect();
      const px = r.width ? (e.clientX - r.left) / r.width : 0.5;
      const py = r.height ? (e.clientY - r.top) / r.height : 0.5;
      const dx = (px - 0.5) * 2;
      const dy = (py - 0.5) * 2;
      // liquid press: squash toward contact point
      el.style.setProperty("--press-x", (1 + Math.abs(dy) * 0.08 - Math.abs(dx) * 0.03).toFixed(4));
      el.style.setProperty("--press-y", (0.94 - Math.abs(dy) * 0.03 + Math.abs(dx) * 0.03).toFixed(4));
      el.style.setProperty("--press-tx", `${dx * 5}px`);
      el.style.setProperty("--press-ty", `${dy * 4 + 2}px`);
      targetScale = 14;
      ensureAnim();
    };

    const onPointerUp = (e: PointerEvent) => {
      const el = active || closestTarget(e.target);
      if (!el) return;
      el.classList.remove("is-pressed");
      el.classList.add("is-released");
      // keep press vars so the spring animation starts from the pressed shape
      window.setTimeout(() => {
        el.classList.remove("is-released");
        el.style.setProperty("--press-x", "1");
        el.style.setProperty("--press-y", "1");
        el.style.setProperty("--press-tx", "0px");
        el.style.setProperty("--press-ty", "0px");
        if (hovered !== el) {
          el.style.transformOrigin = "50% 50%";
          el.style.setProperty("--stretch-x", "1");
          el.style.setProperty("--stretch-y", "1");
          el.style.setProperty("--skew-x", "0deg");
          el.style.setProperty("--skew-y", "0deg");
          el.style.setProperty("--lift-x", "0px");
          el.style.setProperty("--lift-y", "0px");
        }
      }, 560);
      active = null;
      targetScale = hovered ? 5 : 0;
      ensureAnim();
    };

    const onPointerCancel = () => {
      if (active) {
        active.classList.remove("is-pressed");
        active.classList.remove("is-released");
        active = null;
      }
      targetScale = hovered ? 5 : 0;
      ensureAnim();
    };

    document.addEventListener("pointerover", onPointerOver, { passive: true });
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerout", onPointerOut, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("pointercancel", onPointerCancel, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerCancel);
    };
  }, []);

  return null;
}
