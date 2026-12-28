# michaelberea.com

Personal site for Michael Berea. Full stack software engineer in Kenosha,
Wisconsin. One page: resume and the websites he has built.

Rebuilt December 2026 as plain HTML, CSS and JavaScript, replacing a Next.js
version. Simplification was deliberate. Don't add a framework back.

## Stack

**Plain HTML, CSS and JavaScript. No dependencies, no build step, no
framework.** Deployed to Netlify from GitHub `michaelberea/michaelbereanextsite`,
branch `master`, which serves the repo root as-is.

```bash
open index.html        # that's it, no server needed
python3 -m http.server # or serve the folder if you want absolute paths to work
npm run lint:ai        # check for AI-built tells before committing
```

Push to `master` triggers the Netlify deploy. Domain and DNS are on Netlify
(NS1 nameservers). Nothing about DNS should ever need to change.

## Hard constraints

- **No framework, no build step, no package dependencies.** `package.json`
  exists only to hold the lint script. If something seems to need React,
  Next.js or a bundler, it doesn't.
- **No `node_modules` in the deploy.** Netlify runs no build command.
- **`@netlify/plugin-nextjs` must stay uninstalled on the Netlify project.**
  It was installed through the Netlify UI, so `netlify.toml` can't remove it.
  While it's installed, every deploy fails at `onPreBuild` with "Your publish
  directory is pointing to the base directory of your site", because the
  plugin insists on a Next.js publish dir and this site publishes the root.
  This blocked the Dec 2026 rebuild from going live.
- Fonts load via `<link>` to Google Fonts in `index.html`. Keep it that way.
- Absolute paths (`/styles.css`, `/portrait.jpg`) so the page works from the
  domain root. Opening `index.html` straight off disk will miss them; serve
  the folder instead.

## File map

| What | Where |
|---|---|
| The entire site: all copy and markup | `index.html` |
| Every style rule and design token | `styles.css` |
| Footer year, the only script | `script.js` |
| Portrait, OG image, icons | `portrait.jpg`, `og.jpg`, `favicon.svg`, `apple-touch-icon.png` |
| Deploy config and headers | `netlify.toml` |
| Anti-AI-tell check | `scripts/lint-ai-tells.mjs` |
| Why the site reads the way it does | `docs/AI-TELL-AUDIT.md` |

There is no content file and no CMS. Copy edits happen in `index.html`.

## What goes on the site

The page mirrors the resume and nothing else. Keep it that way.

- **Experience:** only roles on the current resume, with the resume's own
  bullets. Four employers: Quorum, Skyla, Educators, ATC.
- **Websites:** only southportwebco.com and dadlifts.fitness (both on the
  resume), plus the two sites built for Myles through Southport Web Co:
  platinumtileandstone.com and platinumrestorationwi.com. Nothing else.
- **Skills and education:** straight from the resume.
- The phone number on the resume is deliberately **not** on the site. The
  site is fully indexed, and a personal cell would be scraped.
- No blog, no `/now` page, no stump grinding business, no client work beyond
  the four sites above. All of that was removed on purpose in Dec 2026.

Don't invent work, dates, clients or metrics. If the resume doesn't say it,
it doesn't go on the page.

## Design system

Palette is Kenosha harbor: limestone paper, slate ink, oxidized copper accent,
brass on the dark band. Tokens live in `:root` in `styles.css`.

```
--ink #16212b   --paper #e9eae5
--slate #5a6b78 --patina #2f6b5c  --brass #b98a2e
```

Type: **Libre Franklin** (display, 700 to 800, tight tracking) / **Newsreader**
(body serif) / **IBM Plex Mono** (datelines and metadata only, uppercase,
letter-spaced ~0.16em).

Libre Franklin has **no width axis**. Never add `font-variation-settings: "wdth"`.

### Rules to hold

- One accent color doing real work. Patina for links and interactive states,
  brass only on the dark band. Don't introduce a third.
- Hairline rules (`--rule`) separate sections. No card shadows, no
  border-radius anywhere. The design is flat and ruled on purpose.
- Motion is minimal: one sweep on the masthead rule, a padding shift on entry
  hover. Nothing else. `prefers-reduced-motion` is fully handled. Keep it
  that way.
- The portrait runs in **full color**. It used to carry a grayscale and
  multiply treatment; Michael asked for color in Dec 2026. Don't reapply the
  filter without asking.
- Body copy is capped at `--measure` (34rem). Don't let prose run full width.
- The **manifest** (the ruled key/value list used for skills and education) is
  the signature element. Don't dilute it.
- **Vertical padding on `.band`, `.foot` and `.masthead` must use
  `padding-top` / `padding-bottom`, never the `padding: X 0` shorthand.** The
  shorthand silently overrides the horizontal gutter those elements inherit
  from `.shell` and dumps the text against the screen edge on phones. This
  bug has been introduced twice. Don't make it three.

### Voice

Plain, direct, specific. Concrete nouns over abstractions. Minimal wording:
the resume's facts, not prose about them. No marketing register, no
"passionate about," no em dashes whatsoever. If a sentence could appear on
any engineer's site, it's wrong. Michael's own phrasing beats polished
template language every time. When in doubt, keep his.

## Don't let it look AI-built

Same standard as the Platinum Restoration site. The research behind it is in
that repo's `docs/DESIGN-AUDIT.md`; this site's own audit is in
`docs/AI-TELL-AUDIT.md`. The rules are enforced by
`scripts/lint-ai-tells.mjs`. Run `npm run lint:ai` before every commit.

**Never put on the page:**

- a small all-caps letter-spaced label above a heading (the "eyebrow")
- middle-dot separators (`·`). Use commas
- arrows appended to link text
- em dashes or en dashes anywhere in copy, including date ranges: write
  "Jun 2023 to Oct 2023"
- pills, chips, status dots, big-number stat strips, icon-in-a-circle cards,
  01/02/03 numbered circles, accent bars on cards
- "Read more" / "Learn more" / "Click here". Link text says where it goes
- Title Case On Every Heading (sentence case; job titles are proper nouns)
- more than one question headline per page

**Copy constructions to avoid** (the lint can't catch these; you have to):

- the rule of three, especially with a joke or reversal as the third item
- negative parallelism: "X, not Y", "not just X but Y", "rather than"
- the brag setup: "not many people can do this. I can."
- the trailing reversal: "..., which is slower and better than it sounds"
- slogans and vague promises. Replace each with a fact.

**What actually keeps it from reading as generated** is the specifics an AI
can't invent: real employers and dates, the real portrait, named sites, the
county. Those are the asset. Don't trade them for polish.

## Open tasks

- [ ] `og.jpg` still says "Software engineer / Kenosha, Wisconsin". Fine as
      is, but it predates the resume rewrite if the title ever changes.
- [ ] No structured data (`JSON-LD` `Person`). Worth adding if search
      presence matters.

## Deliberate decisions, don't undo without asking

- Plain HTML, CSS and JS. No framework, no build step.
- No analytics. If added, it should be something cookie-free.
- No newsletter signup, no social embeds, no CMS.
- No phone number on the page.
- Nothing about political ambitions or job searching appears on the site.
- Kids are not named or pictured. The site is fully indexed, so this is a
  privacy call, not an oversight.
- Leave Claude attribution off commits and PRs in this repo.
