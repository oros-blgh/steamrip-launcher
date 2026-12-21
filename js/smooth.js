/* Smooth scrolling.
   A mouse wheel moves the page in small eased steps instead of jumping, and in-page links glide.
   Left on native scrolling, because the browser already does it well: trackpads, touch, the keyboard,
   scrollbar drags, open dialogs, scrollable boxes and anyone who asked for reduced motion. */
(function () {
  "use strict";
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (reduce.matches || !finePointer.matches) return;

  const EASE = 0.12; // share of the remaining distance covered each frame
  const STOP = 0.4; // px: close enough to stop
  let current = window.scrollY;
  let target = current;
  let running = false;
  let ownScroll = false;

  root.classList.add("smooth");

  const maxScroll = () => Math.max(0, root.scrollHeight - window.innerHeight);
  const clamp = (v) => Math.min(Math.max(v, 0), maxScroll());

  function frame() {
    const gap = target - current;
    if (Math.abs(gap) < STOP) {
      current = target;
      running = false;
    } else {
      current += gap * EASE;
    }
    ownScroll = true;
    window.scrollTo({ top: current, behavior: "instant" });
    if (running) requestAnimationFrame(frame);
  }
  function run() {
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  }

  /* Anything else that moves the page (keys, scrollbar, trackpad) takes over, and we follow it. */
  window.addEventListener(
    "scroll",
    () => {
      if (ownScroll) {
        ownScroll = false;
        return;
      }
      current = target = window.scrollY;
      running = false;
    },
    { passive: true }
  );

  function canScrollInside(el) {
    for (; el instanceof Element && el !== document.body && el !== root; el = el.parentElement) {
      const o = getComputedStyle(el).overflowY;
      if ((o === "auto" || o === "scroll") && el.scrollHeight > el.clientHeight) return true;
    }
    return false;
  }

  window.addEventListener(
    "wheel",
    (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.shiftKey || e.deltaX !== 0 && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.querySelector("dialog[open]") || canScrollInside(e.target)) return;
      const lines = e.deltaMode === 1;
      // Small pixel deltas come from a trackpad, which is already smooth.
      if (!lines && Math.abs(e.deltaY) < 50) return;
      e.preventDefault();
      if (!running) current = window.scrollY;
      target = clamp(target + (lines ? e.deltaY * 40 : e.deltaY));
      run();
    },
    { passive: false }
  );

  /* In-page links glide to their section, then move focus there like a normal jump. */
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const id = decodeURIComponent(a.getAttribute("href").slice(1));
    const dest = id ? document.getElementById(id) : root;
    if (!dest) return;
    e.preventDefault();
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    current = window.scrollY;
    target = clamp(id ? dest.getBoundingClientRect().top + window.scrollY - pad : 0);
    run();
    if (id) {
      history.pushState(null, "", "#" + id);
      if (!dest.hasAttribute("tabindex")) dest.setAttribute("tabindex", "-1");
      dest.focus({ preventScroll: true });
    }
  });
})();
