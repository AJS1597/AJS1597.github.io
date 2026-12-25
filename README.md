# AJS1597.github.io — MAGI Terminal

An Evangelion-inspired terminal homepage for `AJS1597`. It lists every public repo with a GitHub Page and opens the selected page.

## Repo list

- On load, `app.js` asks the public GitHub API for `AJS1597` repos. It keeps repos with `has_pages: true` and skips the `AJS1597.github.io` profile repo.
- The list is sorted by most recent push.
- `repos.js` is the saved fallback snapshot. The static rows in `index.html` are the no-JS fallback.
- New repos with Pages appear after the next page load. No build step is needed.

## Files

- `index.html` — terminal home page, boot screen, fallback repo rows.
- `styles.css` — NERV/MAGI theme, responsive layout, 404 styles.
- `app.js` — boot sequence, clock, live sync, keyboard controls.
- `repos.js` — fallback repo snapshot.
- `404.html` — signal-lost page.
- `fonts/` — self-hosted Barlow Condensed and IBM Plex Mono (SIL OFL 1.1, licenses included).
- `.nojekyll` — turns off Jekyll on GitHub Pages.

## Controls

- Click a row, or use `Up` / `Down` and `Enter`.
- Number keys `1`–`9` open the matching row.
- The boot screen plays once per tab. Click it or press any key to skip it.
- The boot screen is off for `prefers-reduced-motion`.

## Local preview

```bash
cd ~/Github_Page_User
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173/`.

## Deploy

This folder is the `main` branch root of the public repo `AJS1597/AJS1597.github.io`. GitHub Pages serves from `main` / root, so the site goes live at https://ajs1597.github.io/.
