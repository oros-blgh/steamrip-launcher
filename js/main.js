/* Wires the page to config.js and adds the motion: shelf, reveals, header. */
(function () {
  const { downloadUrl, repoUrl, version } = window.SITE;

  /* Links, version and file name all come from config.js. */
  document.querySelectorAll("[data-download]").forEach((a) => (a.href = downloadUrl));
  document.querySelectorAll("[data-repo]").forEach((a) => (a.href = repoUrl));
  document.querySelectorAll("[data-version]").forEach((el) => (el.textContent = version));
  document.querySelectorAll("[data-vchip]").forEach((el) => (el.textContent = "v" + version));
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
  const links = Array.from(document.querySelectorAll(".bar nav a:not([data-download])"));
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
  /* Four covers in one row. A hairline under each row is the shelf. The full library is in the demo below. */
  const HERO_IDS = [730, 1245620, 1086940, 292030];
  const heroGames = HERO_IDS.map((id) => window.SAMPLE_GAMES.find((g) => g.id === id)).filter(Boolean);
  const covers = heroGames.map((game, i) => {
    const tile = window.Covers.tileFor(game, { caption: true });
    tile.style.setProperty("--i", i);
    shelf.append(tile);
    if (i === heroGames.length - 1) {
      const line = document.createElement("span");
      line.className = "shelf-line";
      line.setAttribute("aria-hidden", "true");
      shelf.append(line);
    }
    return tile;
  });
  requestAnimationFrame(() => requestAnimationFrame(() => covers.forEach((c) => c.classList.add("is-in"))));

  /* Every few seconds two covers trade places. They slide across, then the DOM order is swapped. */
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && covers.length > 1) {
    let busy = false;
    let hovering = false;
    shelf.addEventListener("pointerenter", () => { hovering = true; });
    shelf.addEventListener("pointerleave", () => { hovering = false; });
    const swap = () => {
      if (busy || hovering || document.hidden) return;
      const order = [...shelf.querySelectorAll(".cover")];
      const i = Math.floor(Math.random() * order.length);
      let k = Math.floor(Math.random() * (order.length - 1));
      if (k >= i) k++;
      const a = order[i], b = order[k];
      const dx = b.getBoundingClientRect().left - a.getBoundingClientRect().left;
      const opts = { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
      busy = true;
      const pa = a.animate([{ translate: "0 0" }, { translate: dx + "px 0" }], opts);
      const pb = b.animate([{ translate: "0 0" }, { translate: -dx + "px 0" }], opts);
      Promise.all([pa.finished, pb.finished]).then(() => {
        const ia = order.indexOf(a), ib = order.indexOf(b);
        const line = shelf.querySelector(".shelf-line");
        order[ia] = b; order[ib] = a;
        order.forEach((el) => shelf.insertBefore(el, line));
        pa.cancel(); pb.cancel();
        busy = false;
      }).catch(() => { busy = false; });
    };
    setInterval(swap, 3800);
  }

  /* Installer: a wall of covers in three columns, like the real installer. */
  const wall = document.getElementById("inst-wall");
  if (wall) {
    for (let c = 0; c < 3; c++) {
      const col = document.createElement("div");
      col.className = "inst-col";
      const own = window.SAMPLE_GAMES.filter((_, i) => i % 3 === c);
      own.forEach((game) => {
        const img = new Image();
        img.src = window.Covers.coverUrl(game.id);
        img.alt = "";
        img.width = 108;
        img.height = 162;
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", () => img.classList.add("is-missing"));
        col.append(img);
      });
      wall.append(col);
    }
  }

  /* Mobile menu. Closes on a link tap, on Escape and on a tap outside. */
  const menuBtn = document.getElementById("menu-btn");
  const nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".bar")) setMenu(false);
  });

  /* Screenshots open larger in a dialog. Escape and a click outside close it. */
  const box = document.getElementById("lightbox");
  const boxImg = document.getElementById("lb-img");
  document.querySelectorAll("[data-zoom]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const img = btn.querySelector("img");
      boxImg.src = img.currentSrc || img.src;
      boxImg.alt = img.alt;
      box.showModal();
    })
  );
  document.getElementById("lb-close").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => {
    if (e.target === box) box.close();
  });

  window.addEventListener("scroll", barState, { passive: true });

})();
