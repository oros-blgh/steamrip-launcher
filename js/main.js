/* Wires the page to config.js and fills the cover shelf. */
(function () {
  const { downloadUrl, repoUrl, version } = window.SITE;

  document.querySelectorAll("[data-download]").forEach((a) => {
    a.href = downloadUrl;
  });
  document.querySelectorAll("[data-repo]").forEach((a) => {
    a.href = repoUrl;
  });
  document.querySelectorAll("[data-version]").forEach((el) => {
    el.textContent = version;
  });

  const shelf = document.getElementById("shelf");
  window.SAMPLE_GAMES.forEach((game) => shelf.append(window.Covers.tileFor(game)));
})();
