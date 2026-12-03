// Adulthood, Reviewed in One Sentence — make.fun entry.
// A tiny Node program that writes one single-line product review of
// being an adult to <output-dir>/entry.txt, enforcing the bounty gate:
// UTF-8 text, 1-160 characters, one line, at most 25 words, no links.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const REVIEW =
  "One star. I bought adulthood for the freedom; it auto-renews in bills, laundry, and 7 a.m. alarms, and there is no cancel button.";

const MAX_CHARS = 160;
const MAX_WORDS = 25;

function validate(line: string): void {
  const chars = [...line];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(`entry must be 1-${MAX_CHARS} characters, got ${chars.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  const words = line.trim().split(/\s+/);
  if (words.length > MAX_WORDS) {
    throw new Error(`entry must be at most ${MAX_WORDS} words, got ${words.length}`);
  }
  if (/https?:\/\/|www\./i.test(line)) {
    throw new Error("entry must contain no links");
  }
}

function main(): void {
  validate(REVIEW);
  const outDir = process.env.MAKEFUN_OUTPUT ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, REVIEW, "utf8"); // no trailing newline: single line
  // Re-read and re-validate what was actually written, so a bad write
  // fails loudly instead of silently shipping an invalid entry.
  validate(readFileSync(outPath, "utf8"));
  console.log(`wrote ${outPath} (${[...REVIEW].length} chars, ${REVIEW.trim().split(/\s+/).length} words)`);
}

try {
  main();
} catch (err) {
  console.error(`error: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}
