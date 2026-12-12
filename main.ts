// Loading screen tip entry.
//
// Writes exactly one line to entry.txt inside MAKEFUN_OUTPUT_DIR
// (falling back to ./out beside this file), then reads it back and
// validates it against the competition gate: UTF-8 text, 1 to 160
// characters, a single line, not only white space. Any mismatch
// throws, so a broken entry fails loudly instead of silently.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_LINE =
  "Tip: Adulting has no autosave. The boss fight is a dentist appointment you keep rescheduling, and the loot is just a sticker.";

const GATE_MIN = 1;
const GATE_MAX = 160;

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim() !== "") {
    return resolve(fromEnv);
  }
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "out");
}

function checkGate(text: string): void {
  const chars = [...text].length;
  if (chars < GATE_MIN || chars > GATE_MAX) {
    throw new Error(
      `entry is ${chars} characters, outside the ${GATE_MIN}-${GATE_MAX} gate`,
    );
  }
  if (text.trim() === "") {
    throw new Error("entry is only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
}

function writeEntry(): string {
  checkGate(ENTRY_LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, ENTRY_LINE, "utf8");
  return target;
}

const written = writeEntry();

// Read-back validation: what landed on disk must be the line itself,
// byte for byte in UTF-8, and still inside the gate.
const onDisk = readFileSync(written, "utf8");
if (onDisk !== ENTRY_LINE) {
  throw new Error("read-back mismatch: entry.txt does not hold the entry line");
}
checkGate(onDisk);

// The line is fixed copy; pin its exact length so an accidental edit
// to the text is caught here rather than at the gate.
const EXPECTED_CHARS = 125;
if ([...onDisk].length !== EXPECTED_CHARS) {
  throw new Error(
    `entry line drifted: expected ${EXPECTED_CHARS} characters, got ${[...onDisk].length}`,
  );
}

console.log(`wrote ${written} (${[...onDisk].length} characters)`);
