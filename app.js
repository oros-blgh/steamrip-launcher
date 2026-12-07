// Fills in the download link and version from config.js, and tilts the hero screenshot a little.
(function () {
  var cfg = window.SITE || {};
  var repo = cfg.REPO || "Darkgaemer/steamrip-launcher";
  var releases = "https://github.com/" + repo + "/releases/latest";
  var buttons = document.querySelectorAll("[data-download]");
  var versionEls = document.querySelectorAll("[data-version]");
  var sizeEls = document.querySelectorAll("[data-size]");

  function setLink(url) { buttons.forEach(function (b) { b.href = url; }); }
  function setVersion(v) {
    if (!v) return;
    versionEls.forEach(function (el) { el.textContent = "Version " + v; el.hidden = false; });
  }
  function setSize(bytes) {
    if (!bytes) return;
    sizeEls.forEach(function (el) { el.textContent = (bytes / 1048576).toFixed(1) + " MB"; el.hidden = false; });
  }

  setLink(cfg.DOWNLOAD_URL || releases);   // works even if the script below fails
  setVersion(cfg.VERSION);

  if (!cfg.DOWNLOAD_URL || !cfg.VERSION) {
    fetch("https://api.github.com/repos/" + repo + "/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rel) {
        if (!rel) return;
        var asset = (rel.assets || []).find(function (a) { return /^SteamRIPGameHub.*\.zip$/i.test(a.name); });
        if (!cfg.DOWNLOAD_URL && asset) { setLink(asset.browser_download_url); setSize(asset.size); }
        if (!cfg.VERSION) setVersion(String(rel.tag_name || "").replace(/^v/i, ""));
      })
      .catch(function () { /* offline or rate limited: the button still opens the releases page */ });
  }

  var shot = document.querySelector(".shot figure");
  if (shot && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && window.matchMedia("(hover: hover)").matches) {
    var host = shot.parentElement;
    host.addEventListener("pointermove", function (e) {
      var r = host.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      shot.style.transform = "rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 6).toFixed(2) + "deg)";
    });
    host.addEventListener("pointerleave", function () { shot.style.transform = ""; });
  }
})();
