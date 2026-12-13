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

  function fallback(tile, game) {
    tile.classList.add("is-fallback");
    tile.style.setProperty("--hue", hueFor(game.name));
    tile.replaceChildren();
    const letter = document.createElement("span");
    letter.textContent = game.name.trim().charAt(0).toUpperCase();
    letter.setAttribute("aria-hidden", "true");
    tile.append(letter);
  }

  function tileFor(game) {
    const tile = document.createElement("figure");
    tile.className = "cover";
    const img = new Image();
    img.alt = game.name;
    img.width = 600;
    img.height = 900;
    img.decoding = "async";
    img.addEventListener("load", () => tile.classList.add("is-loaded"));
    img.addEventListener("error", () => fallback(tile, game));
    img.src = coverUrl(game.id);
    tile.append(img);
    return tile;
  }

  window.Covers = { coverUrl, tileFor };
})();
