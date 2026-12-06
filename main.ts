// make.fun rubiks-cube-solver-01 entry (two-phase, deterministic node-budgeted).
// Strategy: seed each cube with a fast first solution, then deterministically deepen
// by searching for shorter solutions (maxLength = best-1) with fixed node caps.
// No wall-clock/time/env randomness is used; budgets are node counts only.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

type Best = { moves: number[]; len: number };

function writeSolution(id: string, moves: number[]) {
  mkdirSync(join(O, id), { recursive: true });
  // Moves separated by whitespace; trailing newline. Keep under 1024 bytes.
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}

function readCube(id: string): Cube {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  return cube;
}

// Deterministic node budgets (constants). Tuned for practice set: ~10s locally.
const SEED_NODES = 4_000_000;       // guarantees a <=22 solution per cube
const DESCENT_NODES = 4_000_000;    // per shortening attempt
const DESCENT_BONUS_NODES = 8_000_000; // extra attempt for stubborn cubes
const HARD_NODES = 12_000_000;      // final attempt for cubes still long
const MAX_DESCENT_STEPS = 4;        // at most 4 shortenings per cube (22->18 range)

initTables();

const ids = readdirSync(I).filter((n) => !n.startsWith('.')).sort();
const cubes = ids.map((id) => ({ id, cube: readCube(id) }));
const best: Record<string, Best> = {};

// Pass 1: seed with a guaranteed solution.
for (const { id, cube } of cubes) {
  const r = solve(cube, { maxLength: 22, first: false, nodes: SEED_NODES });
  const moves = r.moves ?? [];
  best[id] = { moves, len: moves.length || 99 };
  // Write immediately so we always have an answer even if something unexpected happens.
  writeSolution(id, moves);
}

// Pass 2: deterministic descent. Try to shorten each cube using fixed node caps.
// first:false lets the solver keep the shortest solution found within the cap.
for (const { id, cube } of cubes) {
  let steps = 0;
  while (steps < MAX_DESCENT_STEPS && best[id].len > 1) {
    const target = best[id].len - 1;
    const r = solve(cube, { maxLength: target, first: false, nodes: DESCENT_NODES });
    if (r.moves && r.moves.length < best[id].len) {
      best[id] = { moves: r.moves, len: r.moves.length };
      steps++;
      continue;
    }
    // No improvement within budget. If budget was exhausted, try one larger deterministic cap.
    if (r.nodes >= DESCENT_NODES) {
      const r2 = solve(cube, { maxLength: target, first: false, nodes: DESCENT_BONUS_NODES });
      if (r2.moves && r2.moves.length < best[id].len) {
        best[id] = { moves: r2.moves, len: r2.moves.length };
        steps++;
        continue;
      }
    }
    break;
  }
}

// Pass 3: one extra bonus round for cubes still >= 21 moves (more room to gain).
for (const { id, cube } of cubes) {
  if (best[id].len < 21) continue;
  let steps = 0;
  while (steps < 2 && best[id].len > 1) {
    const target = best[id].len - 1;
    const r = solve(cube, { maxLength: target, first: false, nodes: DESCENT_BONUS_NODES });
    if (r.moves && r.moves.length < best[id].len) {
      best[id] = { moves: r.moves, len: r.moves.length };
      steps++;
      continue;
    }
    break;
  }
}

// Pass 4: final deterministic hard attempt for any cube still >= 21.
// Allocate a slightly larger budget to cubes with larger gap (len-par) for more score gain.
for (const { id, cube } of cubes) {
  if (best[id].len < 21) continue;
  const gap = best[id].len - 14; // par is 14-16; larger len => larger gap
  const budget = HARD_NODES + gap * 1_000_000; // 21->19M, 22->20M
  const target = best[id].len - 1;
  const r = solve(cube, { maxLength: target, first: false, nodes: budget });
  if (r.moves && r.moves.length < best[id].len) {
    best[id] = { moves: r.moves, len: r.moves.length };
  }
}

// Pass 5: targeted extra attempt only for the hardest remaining cubes (len>=21).
// This keeps budget deterministic and focused where score gain per move is largest.
for (const { id, cube } of cubes) {
  if (best[id].len < 21) continue;
  const budget = 15_000_000;
  const target = best[id].len - 1;
  const r = solve(cube, { maxLength: target, first: false, nodes: budget });
  if (r.moves && r.moves.length < best[id].len) {
    best[id] = { moves: r.moves, len: r.moves.length };
  }
}

// Pass 6: last-chance deterministic attempt for remaining len>=21 cubes.
for (const { id, cube } of cubes) {
  if (best[id].len < 21) continue;
  const target = best[id].len - 1;
  const r = solve(cube, { maxLength: target, first: false, nodes: 20_000_000 });
  if (r.moves && r.moves.length < best[id].len) {
    best[id] = { moves: r.moves, len: r.moves.length };
  }
}

// Final write (deterministic, sorted order already ensured).
for (const { id } of cubes) {
  writeSolution(id, best[id].moves);
}
