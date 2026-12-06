# Task: build a Rubik's Cube solver entry (main.ts) for make.fun bounty rubiks-cube-solver-01

You are working in a git repo that is the entry. Files already present:
- `cube.mjs`, `twophase.mjs` — make.fun's two-phase 1.0.0 baseline (cubejs-derived, MIT). Use them as the engine.
- `NOTICE`, `LICENSE`, `README.md` — keep, touch each with at least one line of edit (comment or doc tweak).
- `baseline-main.ts` — UNTRACKED reference copy of the house baseline driver. Never import it. Read it for reference only.

## Hard rules (judge checks these)
- Entry = `main.ts` at repo root, run as `node /bot/main.ts` on Node 22 (types stripped natively; plain JS/TS erasable syntax).
- It must answer 10 instances: reads `/input/<id>/cube.txt` (54-letter facelet string, Kociemba order U R F D L B), writes `/output/<id>/solution.txt` (UTF-8, ≤1024 bytes, moves separated by whitespace, tokens like `U`, `U2`, `U'`). Honor `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` env overrides (default `/input`, `/output`).
- One wall budget of 60 s for the WHOLE set of 10, but the program must NOT read the wall clock, env, or any nondeterminism: budget all search work by counting NODES, never by time. Two executions must write byte-identical outputs.
- 1 CPU, 512 MB RAM. Whole repo ≤ 1 MiB. No network, no reading files outside /bot, /input, /output, /tmp.
- Score per instance: 200 points if solved + 800 × min(1, par/moves)² where par = scramble length − 2 (par ∈ 14..16, scrambles are 16–18 random face turns, so a solution ≤ scramble length exists). Unsolved or invalid = 0. Total = mean × 1000. Shorter solutions score hugely more near par.
- House baseline (first two-phase solution ≤22 moves) scores ~565,000. Our entry must clearly beat that; target ≥ 700,000 on the practice set, stretch 800,000+.
- Create/modify every file ONLY with your write/edit tools — NEVER shell heredocs, cat >, or sed to create files.
- Every tracked file in the repo must get at least one line written or edited by you (LICENSE, README.md, NOTICE, cube.mjs, twophase.mjs, main.ts).

## Engine facts
`twophase.mjs` exports `initTables()` (build once, ~1 s) and `solve(cube, {maxLength, nodes, first})` returning `{moves, nodes}` — the shortest solution found within maxLength and the given node budget (`first: true` stops at first solution). `cube.mjs` exports `Cube` (with `Cube.fromFacelets`, `cube.moves(...)`) and `moveName`. See `baseline-main.ts` for the minimal driver.

## Driver to build (main.ts)
1. `initTables()` once.
2. First pass: for each cube in sorted id order, get a ≤22 solution with a small node budget (fast, guarantees every instance answered).
3. Deepening pass: spend a large deterministic node budget improving solutions — repeatedly call solve with maxLength = currentBest − 1 and fresh node caps; stop lowering when no improvement within the cap. Keep the best (shortest) solution per cube; write best at the end.
4. Budget purely in nodes: pick a TOTAL node budget across the 10 cubes (tune by measuring practice score & wall time locally), split so that cubes that are already short get bigger shares (gains near par are worth the most: points gained going m→m−1 grows as m shrinks). All budgets are constants or derived from node counts only.
5. Calibrate: run locally with
   `MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts` from the KIT dir (use the absolute kit path /root/makefun/rubiks-cube-solver-01-run-20261206-kit; create the out dir with mkdir -p first) and score with
   `MAKEFUN_OUTPUT_DIR=out MAKEFUN_REFERENCE_DIR=practice/reference MAKEFUN_SCORES_DIR=../scores node program/scorer/score.ts`
   (run from the kit dir). Aim for total wall well under 20 s locally (server is slower) while maximizing score. Iterate: raise the total node budget while wall time allows; keep per-cube budgets deterministic.
6. If solve()'s node cap makes the deepening too slow to be useful, you may edit `twophase.mjs` (it is ours to modify) — e.g. better pruning reuse, cheaper phase-2 node counting, or starting phase 2 from multiple phase-1 solutions. Keep its MIT header and attribution; add a short comment on what you changed.
7. Keep `NOTICE` and `LICENSE` as is except a harmless one-line touch; add one line to README.md describing the driver.

Deliver: main.ts + any engine edits, calibrated so a full practice run is ≤ ~15–20 s locally and the score is as high as you got it. Print the final practice scores.json numbers and the wall time in your final message.

(Second-pass note: driver/engine were recalibrated with deterministic node budgets.)
