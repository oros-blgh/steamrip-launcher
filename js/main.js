/* Wires the page to config.js and adds the motion: shelf, reveals, header. */
(function () {
  const { downloadUrl, repoUrl, version } = window.SITE;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Links, version and file name all come from config.js. */
  document.querySelectorAll("[data-download]").forEach((a) => (a.href = downloadUrl));
  document.querySelectorAll("[data-repo]").forEach((a) => (a.href = repoUrl));
  document.querySelectorAll("[data-version]").forEach((el) => (el.textContent = version));
  const fileName = decodeURIComponent(downloadUrl.split("/").pop() || "");
  document.querySelectorAll("[data-filename]").forEach((el) => {
    if (fileName) el.textContent = fileName;
  });

  /* Tell non-Windows visitors before they download. */
  const ua = navigator.userAgent || "";
  if (ua && !/Windows/i.test(ua)) {
    const note = document.getElementById("platform-note");
    if (note) note.hidden = false;
  }

  /* Header: solid once the page scrolls, and the section in view is marked. */
  const bar = document.getElementById("bar");
  const links = Array.from(document.querySelectorAll(".bar nav a"));
  const heroEl = document.getElementById("top");
  function barState() {
    bar.classList.toggle("is-stuck", window.scrollY > 8);
  }
  barState();

  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          links.forEach((a) => {
            const on = a.getAttribute("href") === "#" + e.target.id;
            a.classList.toggle("is-on", on);
            if (on) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    links.forEach((a) => {
      const s = document.querySelector(a.getAttribute("href"));
      if (s) spy.observe(s);
    });
    if (heroEl) {
      new IntersectionObserver(
        (e) => {
          if (e[0].isIntersecting) {
            links.forEach((a) => {
              a.classList.remove("is-on");
              a.removeAttribute("aria-current");
            });
          }
        },
        { rootMargin: "-45% 0px -50% 0px" }
      ).observe(heroEl);
    }

    /* Reveal blocks as they enter the viewport. */
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            reveal.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));
  } else {
    document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
  }

  /* Hero shelf: covers rise in one after another. */
  const shelf = document.getElementById("shelf");
  const covers = window.SAMPLE_GAMES.map((game, i) => {
    const tile = window.Covers.tileFor(game, { caption: true });
    tile.style.setProperty("--i", i);
    tile.dataset.col = i % 4;
    shelf.append(tile);
    return tile;
  });
  requestAnimationFrame(() => requestAnimationFrame(() => covers.forEach((c) => c.classList.add("is-in"))));

  if (reduce) return;

  /* Shelf parallax. The four columns drift at different speeds as you scroll. */
  const speeds = [0.0, -0.06, 0.03, -0.1];
  const base = [0, 32, 0, 32];
  let ticking = false;
  function drift() {
    ticking = false;
    const y = Math.min(window.scrollY, 900);
    covers.forEach((c) => {
      const col = +c.dataset.col;
      c.style.setProperty("--py", base[col] + y * speeds[col] + "px");
    });
  }
  function onScroll() {
    barState();
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(drift);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  drift();

  /* Tilt toward the pointer on covers and screenshots. */
  if (!finePointer) return;
  function tilt(el, max) {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--ry", (x * max).toFixed(2) + "deg");
      el.style.setProperty("--rx", (-y * max).toFixed(2) + "deg");
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--rx", "0deg");
    });
  }
  covers.forEach((c) => tilt(c, 10));
  document.querySelectorAll("[data-tilt]").forEach((f) => tilt(f, 3));
})();
