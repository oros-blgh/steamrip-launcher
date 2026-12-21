/*
 * Cover loading. A cover is fetched live from Steam's image server.
 * If the image cannot load (offline, blocked, removed), the tile falls
 * back to the game's initial on a colour taken from its name.
 */
(function () {
  const CDN = "https://cdn.cloudflare.steamstatic.com/steam/apps";

  function coverUrl(appId) {
    return CDN + "/" + appId + "/library_600x900.jpg";
  }

  // Same name always gives the same hue, so the fallback is stable.
  function hueFor(name) {
    let h = 0;
    for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
    return h;
  }

  function playtime(minutes) {
    if (minutes < 60) return minutes + " min";
    return Math.round(minutes / 6) / 10 + " hrs";
  }

  function lastPlayed(days) {
    if (days === 0) return "today";
    if (days === 1) return "yesterday";
    return days + " days ago";
  }

  function metaFor(game) {
    if (game.minutes == null) return "Not played yet";
    return playtime(game.minutes) + " · " + lastPlayed(game.daysAgo);
  }

  function fallback(tile, img, game) {
    tile.classList.add("is-fallback");
    tile.style.setProperty("--hue", hueFor(game.name));
    img.remove();
    const letter = document.createElement("span");
    letter.className = "cover-letter";
    letter.textContent = game.name.trim().charAt(0).toUpperCase();
    letter.setAttribute("aria-hidden", "true");
    tile.prepend(letter);
  }

  // Builds one cover. With { caption: true } it also shows the title and
  // play data on hover or focus.
  function tileFor(game, opts) {
    const o = opts || {};
    const tile = document.createElement("figure");
    tile.className = "cover";
    const img = new Image();
    img.alt = game.name;
    img.width = 600;
    img.height = 900;
    img.decoding = "async";
    img.addEventListener("load", () => tile.classList.add("is-loaded"));
    img.addEventListener("error", () => fallback(tile, img, game));
    img.src = coverUrl(game.id);
    tile.append(img);

    if (o.caption) {
      const cap = document.createElement("figcaption");
      cap.className = "cover-cap";
      const title = document.createElement("strong");
      title.textContent = game.name;
      const meta = document.createElement("span");
      meta.textContent = metaFor(game);
      cap.append(title, meta);
      tile.append(cap);
    }
    return tile;
  }

  window.Covers = { coverUrl, tileFor, metaFor };
})();
