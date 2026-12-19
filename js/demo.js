/*
 * The live library in the Library section. It runs on the sample games:
 * tabs, search, sort and favorites all work, nothing is saved.
 */
(function () {
  const root = document.getElementById("demo");
  if (!root || !window.SAMPLE_GAMES) return;

  const grid = document.getElementById("demo-grid");
  const empty = document.getElementById("demo-empty");
  const count = document.getElementById("demo-count");
  const search = document.getElementById("demo-search");
  const sortBtn = document.getElementById("demo-sort");
  const tabs = Array.from(root.querySelectorAll(".tab"));

  const state = {
    tab: "games",
    query: "",
    sort: "name",
    favs: new Set(window.SAMPLE_GAMES.filter((g) => g.fav).map((g) => g.id)),
  };

  const tiles = new Map();
  window.SAMPLE_GAMES.forEach((game) => {
    const tile = window.Covers.tileFor(game, { caption: true });
    tile.tabIndex = 0;
    const star = document.createElement("button");
    star.type = "button";
    star.className = "star";
    star.setAttribute("aria-label", "Favorite " + game.name);
    star.innerHTML =
      '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
    star.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.favs.has(game.id)) state.favs.delete(game.id);
      else state.favs.add(game.id);
      render();
    });
    tile.append(star);
    tiles.set(game.id, { game, tile, star });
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

    // Appending in order moves existing nodes, so sorting needs no rebuild.
    list.forEach((g) => grid.append(tiles.get(g.id).tile));
    tiles.forEach(({ game, tile, star }) => {
      tile.hidden = !shown.has(game.id);
      const on = state.favs.has(game.id);
      star.setAttribute("aria-pressed", String(on));
      tile.classList.toggle("is-fav", on);
    });

    count.textContent =
      state.tab === "collections" ? "0 collections" : list.length + (list.length === 1 ? " game" : " games");
    const msg = emptyMessage();
    empty.hidden = list.length > 0 || !msg;
    empty.textContent = msg;
    sortBtn.textContent = "Sort: " + (state.sort === "name" ? "Name" : "Recent");
    sortBtn.disabled = state.tab === "collections";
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
  sortBtn.addEventListener("click", () => {
    state.sort = state.sort === "name" ? "recent" : "name";
    render();
  });

  render();
})();
