/*
 * The live library inside the app window. It runs on the sample games:
 * tabs, search, sort, selecting a game and starring all work. Nothing is saved.
 */
(function () {
  const root = document.getElementById("demo");
  if (!root || !window.SAMPLE_GAMES) return;

  const grid = document.getElementById("demo-grid");
  const empty = document.getElementById("demo-empty");
  const count = document.getElementById("demo-count");
  const status = document.getElementById("demo-status");
  const search = document.getElementById("demo-search");
  const sortBtn = document.getElementById("demo-sort");
  const sortMenu = document.getElementById("demo-sortmenu");
  const sortOpts = Array.from(sortMenu.querySelectorAll(".sortopt"));
  const sizeBtn = document.getElementById("demo-size");
  const tabs = Array.from(root.querySelectorAll(".tab"));

  const state = {
    tab: "games",
    query: "",
    sort: "name",
    compact: false,
    selected: null,
    favs: new Set(window.SAMPLE_GAMES.filter((g) => g.fav).map((g) => g.id)),
  };

  const STAR =
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';

  const tiles = new Map();
  window.SAMPLE_GAMES.forEach((game) => {
    const tile = window.Covers.tileFor(game, { caption: true });

    // Two sibling buttons, so nothing interactive is nested in another.
    const hit = document.createElement("button");
    hit.type = "button";
    hit.className = "cover-hit";
    hit.setAttribute("aria-label", game.name + ", " + window.Covers.metaFor(game));
    hit.addEventListener("click", () => {
      state.selected = state.selected === game.id ? null : game.id;
      render();
    });

    const star = document.createElement("button");
    star.type = "button";
    star.className = "star";
    star.setAttribute("aria-label", "Favorite " + game.name);
    star.innerHTML = STAR;
    star.addEventListener("click", () => {
      if (state.favs.has(game.id)) state.favs.delete(game.id);
      else state.favs.add(game.id);
      render();
    });

    tile.append(hit, star);
    tiles.set(game.id, { game, tile, hit, star });
  });

  function visibleGames() {
    const q = state.query.trim().toLowerCase();
    let list = window.SAMPLE_GAMES.filter((g) => {
      if (state.tab === "favorites" && !state.favs.has(g.id)) return false;
      if (state.tab === "collections") return false;
      return !q || g.name.toLowerCase().includes(q);
    });
    if (state.sort === "name") {
      list = list.slice().sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // Most recently played first, unplayed games last.
      list = list.slice().sort((a, b) => {
        const da = a.daysAgo == null ? Infinity : a.daysAgo;
        const db = b.daysAgo == null ? Infinity : b.daysAgo;
        return da - db || a.name.localeCompare(b.name);
      });
    }
    return list;
  }

  function emptyMessage() {
    if (state.tab === "collections") return "No collections yet. Group games into your own shelves.";
    if (state.query.trim()) return "No games match \u201c" + state.query.trim() + "\u201d";
    if (state.tab === "favorites") return "No favorites yet. Star a game and it shows up here.";
    return "";
  }

  function render() {
    const list = visibleGames();
    const shown = new Set(list.map((g) => g.id));
    if (state.selected != null && !shown.has(state.selected)) state.selected = null;

    // Appending in order moves existing nodes, so sorting needs no rebuild.
    // Moving a node drops keyboard focus, so put it back afterwards.
    const focused = document.activeElement;
    list.forEach((g) => grid.append(tiles.get(g.id).tile));
    if (focused && focused !== document.activeElement && grid.contains(focused)) {
      focused.focus({ preventScroll: true });
    }
    tiles.forEach(({ game, tile, hit, star }) => {
      tile.hidden = !shown.has(game.id);
      const fav = state.favs.has(game.id);
      const sel = state.selected === game.id;
      star.setAttribute("aria-pressed", String(fav));
      hit.setAttribute("aria-pressed", String(sel));
      tile.classList.toggle("is-fav", fav);
      tile.classList.toggle("is-selected", sel);
    });

    count.textContent =
      state.tab === "collections" ? "0 collections" : list.length + (list.length === 1 ? " game" : " games");
    const msg = emptyMessage();
    empty.hidden = list.length > 0 || !msg;
    empty.textContent = msg;
    sortBtn.disabled = state.tab === "collections";
    if (sortBtn.disabled) setSortMenu(false);
    sortOpts.forEach((o) => {
      const on = o.dataset.sort === state.sort;
      o.classList.toggle("is-on", on);
      o.setAttribute("aria-pressed", String(on));
    });
    grid.classList.toggle("is-compact", state.compact);
    sizeBtn.setAttribute("aria-pressed", String(state.compact));
    sizeBtn.setAttribute("aria-label", state.compact ? "Larger cards" : "Smaller cards");

    const sel = state.selected != null ? tiles.get(state.selected).game : null;
    status.textContent = sel ? sel.name + " \u00b7 " + window.Covers.metaFor(sel) : "Select a game";
  }

  tabs.forEach((btn) =>
    btn.addEventListener("click", () => {
      state.tab = btn.dataset.tab;
      tabs.forEach((t) => {
        const on = t === btn;
        t.classList.toggle("is-on", on);
        t.setAttribute("aria-pressed", String(on));
      });
      render();
    })
  );
  search.addEventListener("input", () => {
    state.query = search.value;
    render();
  });
  function setSortMenu(open) {
    sortMenu.hidden = !open;
    sortBtn.setAttribute("aria-expanded", String(open));
  }
  sortBtn.addEventListener("click", () => setSortMenu(sortMenu.hidden));
  sortOpts.forEach((o) =>
    o.addEventListener("click", () => {
      state.sort = o.dataset.sort;
      render();
      setSortMenu(false);
      sortBtn.focus();
    })
  );
  document.addEventListener("click", (e) => {
    if (!sortMenu.hidden && !sortMenu.contains(e.target) && !sortBtn.contains(e.target)) setSortMenu(false);
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !sortMenu.hidden) {
      setSortMenu(false);
      sortBtn.focus();
    }
  });
  sizeBtn.addEventListener("click", () => {
    state.compact = !state.compact;
    render();
  });

  render();
})();
