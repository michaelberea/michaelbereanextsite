/*
 * Fail the build if the site picks up patterns that make it look AI-built.
 *
 * Ported from the same check on the Platinum Restoration site. The rules and
 * the reasoning behind them are in CLAUDE.md; the research they came from is
 * in that repo's docs/DESIGN-AUDIT.md.
 *
 * The site is plain HTML with no build step, so this runs against the files
 * that ship. Run it before committing: npm run lint:ai
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = ".";
const SKIP = new Set([".git", "node_modules", "docs", "scripts", ".claude"]);

const BANNED_MARKUP = [
  ["&middot;", "middle-dot separator"],
  ["·", "middle-dot separator"],
  ["&rarr;", "arrow in link text"],
  ["→", "arrow in link text"],
  ["&larr;", "arrow in link text"],
  ["←", "arrow in link text"],
  ["&mdash;", "em dash"],
  ["—", "em dash"],
  ["&ndash;", "en dash"],
  ["–", "en dash"],
  ['class="eyebrow', "eyebrow label above a heading"],
  ['class="rail', "pills / chips"],
  ['class="chips', "pills / chips"],
  ['class="pulse', "status dot"],
  ['class="stat', "big-number stat strip"],
  ["card__icon", "icon-in-a-circle cards"],
  ["steps__num", "numbered circles"],
  [">Read more<", "non-descriptive link text"],
  [">Learn more<", "non-descriptive link text"],
  [">Click here<", "non-descriptive link text"],
];

const BANNED_PHRASES = [
  "peace of mind", "what matters most", "you can count on", "rest easy",
  "no surprises", "seamless", "hassle-free", "top-notch", "state-of-the-art",
  "cutting-edge", "look no further", "delve", "elevate", "unparalleled",
  "tailored", "comprehensive", "robust", "we've got you covered",
  "passionate about", "deep dive", "game-changer", "at the end of the day",
  "it's not just", "not just about", "best-in-class", "leverage",
];

// Capitalised words that are allowed mid-heading (proper nouns).
const PROPER = new Set(
  ("Michael Berea Kenosha Wisconsin Symitar Episys PowerOn SymXchange Alkami " +
   "Azure React TypeScript JavaScript Node SQL Server Quorum Skyla Educators " +
   "Credit Union Federal Badger Stump Grinding Elam Sons Handyman Services " +
   "DadLifts Nighthawk Honda Netlify Next Leaflet WisDOT Flowgear Clickatell " +
   "HELOC ACH MFA OTP UAT ADA WCAG BrowserStack CRUD API APIs REST Bootstrap " +
   "Full Stack Software Engineer Programmer Developer Junior Owner Web " +
   "Contract Remote Charlotte NC WI SE Southeast Trust Conversion Close " +
   "Savings Account Beneficiary Management Secure Forms Notes Live Business " +
   "Client Present Freelance Jan Feb Mar Apr Jun Jul Aug Sep Oct Nov Dec I")
    .split(" ")
);

function filesWithExt(dir, ext, acc = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) filesWithExt(full, ext, acc);
    else if (name.endsWith(ext)) acc.push(full);
  }
  return acc;
}

function lint(file, html) {
  const problems = [];

  for (const [needle, why] of BANNED_MARKUP) {
    if (html.includes(needle)) problems.push(`${why}: "${needle}"`);
  }

  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;|&rsquo;/g, "'")
    .replace(/&amp;/g, "&")
    .toLowerCase();

  for (const p of BANNED_PHRASES) {
    if (text.includes(p)) problems.push(`banned phrase: "${p}"`);
  }

  // Sentence case headings, not Title Case On Every Heading.
  for (const m of html.matchAll(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/g)) {
    const words = m[1]
      .replace(/<[^>]+>/g, " ")
      .replace(/&amp;/g, "&")
      .split(/\s+/)
      .filter(Boolean);
    const caps = words
      .slice(1)
      .filter(
        (w) =>
          /^[A-Z][a-z]/.test(w) &&
          w.length > 3 &&
          !PROPER.has(w.replace(/[^A-Za-z]/g, ""))
      );
    if (caps.length >= 2) {
      problems.push(`Title Case heading (use sentence case): "${words.join(" ")}"`);
    }
  }

  // One question headline per page at most; more is a cadence tell.
  const questionHeads = [...html.matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/g)]
    .filter((m) => m[1].includes("?"));
  if (questionHeads.length > 1) {
    problems.push(
      `${questionHeads.length} question headlines (max 1 per page): vary the headline pattern`
    );
  }

  return problems.map((p) => `  ✗ ${relative(".", file)}: ${p}`);
}

const files = filesWithExt(ROOT, ".html");
if (files.length === 0) {
  console.error("lint-ai-tells: found no HTML to check.");
  process.exit(1);
}

const errors = files.flatMap((f) => lint(f, readFileSync(f, "utf8")));

// The display and body faces must not fall back to the AI defaults.
for (const css of filesWithExt(ROOT, ".css")) {
  const src = readFileSync(css, "utf8");
  for (const m of src.matchAll(/--(?:display|body|mono):\s*([^;]+)[;}]/g)) {
    const first = m[1].split(",")[0].trim().replace(/['"]/g, "");
    if (/^(Inter|Roboto|Arial|Helvetica)$/i.test(first)) {
      errors.push(`  ✗ ${relative(".", css)}: default AI font as primary face: ${first}`);
    }
  }
}

if (errors.length) {
  console.error(
    `\nBuild failed: ${errors.length} pattern(s) that make the site look AI-generated (see CLAUDE.md):`
  );
  console.error(errors.join("\n"));
  console.error("");
  process.exit(1);
}

console.log(`✓ no AI tells in ${files.length} page(s)`);
