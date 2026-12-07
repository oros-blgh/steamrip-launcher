# SteamRIP GameHub website

Plain HTML, CSS and JS. No build step.

## Change the download link

Open `config.js`. `DOWNLOAD_URL` is the only thing you need:

- `""` (default): the button automatically links to the newest `SteamRIPGameHub*.zip` of your latest GitHub release and shows its version and size.
- `"https://…"`: the button always goes there.

## Put it online (GitHub Pages)

1. Copy this folder's files into the root (or `/docs`) of the repository `Darkgaemer/steamrip-launcher`.
2. Repository Settings, then Pages, then deploy from that branch and folder.
3. The site appears at `https://darkgaemer.github.io/steamrip-launcher/`, the same address as before.

`.nojekyll` is needed; keep it.
