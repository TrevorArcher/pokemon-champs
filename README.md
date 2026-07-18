# Roster Ranch — Random Team Builder

A random team generator for **Pokémon Champions**. Pick a team size (1–10) and draw a no-duplicates team from the full 235-Pokémon roster, complete with official artwork.

## Files

- `index.html` — page markup
- `styles.css` — all styling
- `pokemon-data.js` — the Pokémon roster list and their PokeAPI ids
- `artwork-data.js` — embedded base64 artwork (no external image requests, works offline)
- `app.js` — app logic (team size control, shuffling, reveal animation)

## Running it

No build step needed. Either:
- Open `index.html` directly in a browser, or
- Serve the folder with any static file server, or
- Enable **GitHub Pages** on this repo (Settings → Pages → deploy from the branch/folder containing these files) and it'll be live at `https://<username>.github.io/<repo>/`

Load order matters if you ever add scripts: `pokemon-data.js` and `artwork-data.js` must load before `app.js`, since `app.js` reads their data. `index.html` already has them in the right order.
