# AJS1597.github.io — MAGI Terminal

An Evangelion-inspired terminal homepage for `AJS1597`. It lists every public repo with a GitHub Page and opens the selected page.

Live at https://www.kordindustries.com/ (custom domain for `AJS1597/AJS1597.github.io`).

## Repo list

- On load, `app.js` asks the public GitHub API for `AJS1597` repos. It keeps repos with `has_pages: true` and skips the `AJS1597.github.io` profile repo.
- The list is sorted by most recent push.
- Project links use the current host: `https://www.kordindustries.com/<repo>/` on the custom domain, or `https://ajs1597.github.io/<repo>/` on the GitHub domain and local preview.
- `repos.js` is the saved fallback snapshot. The static rows in `index.html` are the no-JS fallback.
- New repos with Pages appear after the next page load. No build step is needed.

## Typography

Research notes:

- The show's Japanese title cards and NERV screens use **Matisse EB** by Fontworks (also known as "Eva Mincho"). It is a commercial typeface, no longer sold, and not redistributable, so it is not bundled here. Fontworks made EVA Matisse Classic/Standard for the series.
- The English title cards mostly use **Helvetica**. "NEON GENESIS EVANGELION" uses Century / Century Schoolbook, a few cards use Times, and the logo is custom. Source: Peiran Tan, "The Typographic World of Neon Genesis Evangelion" (Fonts In Use / The Type, 2019), https://www.thetype.com/en/2019/12/29733

The page uses the open-source **EVA Type** lettering (v0.3.2, SIL OFL 1.1), which rebuilds the English Evangelion lettering:

- `EVA Opening` — logo capitals for the brand and hero title.
- `EVA Eyecatch` — narrow sans for the directory heading (English episode-title lettering).
- `EVA Episode` — episode labels, unit numbers and counts.
- `EVA Finale` — condensed serif for repo titles and readout values.
- `EVA Relay` — wide, squared NERV/MAGI interface lettering for labels.
- Body copy: `Arimo` 400 (Helvetica-style, SIL OFL 1.1). Japanese labels: `Shippori Mincho B1` 600 (SIL OFL 1.1 subset).

All display faces use their normal 400 weight. No synthetic bold is used. Sources: https://evatype.dev/ and https://github.com/acheong08/evatype. Licenses are in `fonts/`.

## Files

- `index.html` — terminal home page, boot screen, fallback repo rows.
- `styles.css` — NERV/MAGI theme, responsive layout, 404 styles.
- `app.js` — boot sequence, clock, live sync, keyboard controls.
- `repos.js` — fallback repo snapshot.
- `CNAME` — custom domain `www.kordindustries.com`.
- `404.html` — signal-lost page.
- `fonts/` — EVA Type, Arimo and Shippori Mincho B1 files and licenses.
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

## Deploy and custom domain

This folder is the `main` branch root of the public repo `AJS1597/AJS1597.github.io`. GitHub Pages serves from `main` / root.

- `CNAME` contains `www.kordindustries.com`, and GitHub Pages uses `www.kordindustries.com` as its custom domain.
- At the DNS host for `kordindustries.com`, point `www` to `AJS1597.github.io` with a CNAME record. Do not include the repository name.
- If the domain is on Cloudflare, turn the `www` record's proxy off (DNS only) so GitHub can issue its HTTPS certificate.
- The apex `kordindustries.com` needs GitHub Pages A/AAAA records to redirect to `www`, or a redirect rule at the DNS host.
- GitHub docs: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
