# Rubik's Cube Solver (make.fun rubiks-cube-solver-01)

This entry uses the bundled cubejs-derived two-phase solver (`cube.mjs`, `twophase.mjs`) with a deterministic, node-budgeted driver.

## How it works
- Initializes two-phase tables once.
- Reads all 10 cubes from `${MAKEFUN_INPUT_DIR:-/input}/<id>/cube.txt` in sorted id order.
- Pass 1 (safety): finds a first solution with `maxLength=22` for every cube.
- Pass 2 (improvement): performs deterministic iterative deepening by trying to shorten each cube (`maxLength = best-1`) using fixed node budgets (`first:true`), keeping the best solution found.
- Writes solutions to `${MAKEFUN_OUTPUT_DIR:-/output}/<id>/solution.txt`.

All search limits are node-count based (no wall-clock or randomness), so outputs are deterministic.
- Driver note: multi-pass descent with escalating fixed node caps and an early-reject engine tweak for better node efficiency.
