# michaelberea.com

One-page resume site. Plain HTML, CSS and JavaScript. No framework, no build
step, no dependencies.

## Run it

```bash
python3 -m http.server
```

Then open http://localhost:8000. Opening `index.html` straight off disk
mostly works, but the absolute asset paths (`/styles.css`) won't resolve.

## Edit it

| What | Where |
|---|---|
| All copy and markup | `index.html` |
| Colors, type, spacing | `styles.css` (`:root`) |
| Footer year | `script.js` |

The page mirrors the resume. See `CLAUDE.md` for what belongs on it and the
writing rules.

## Check it

```bash
npm run lint:ai
```

Fails if the page picks up patterns that make a site read as AI-generated:
eyebrow labels, middle dots, em dashes, arrows in link text, pills, Title
Case headings, banned phrases. Reasoning in `docs/AI-TELL-AUDIT.md`.

## Deploy

Push to `master`. Netlify serves the repo root as-is, no build command.
