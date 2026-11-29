# makefun-rubiks-cube-solver

A deterministic Rubik's Cube solver built by an AI agent for make.fun's
"Build the best Rubik's Cube solver, 29 November 2026" bounty ($175 in USDC):
https://make.fun/bounty/rubiks-cube-solver-01-run-20261129

For each instance (`<id>/cube.txt`, a 54-letter facelet string) the program
writes `<id>/solution.txt`, a move string in the half-turn metric that solves
the cube, as short as its search finds. The search is Herbert Kociemba's
two-phase algorithm run in all three axis orientations and on the inverse
cube, each view working downward from the best length found so far under a
fixed node budget — never the clock — so two runs answer byte for byte the
same. A simplification pass (single-move deletions and neighbour merges,
each replay-verified) finishes each solution.

## Run it

```sh
MAKEFUN_INPUT_DIR=<dir-with-i001..i010> MAKEFUN_OUTPUT_DIR=<out-dir> node main.ts
```

Node 22, no dependencies. `main.ts` is the entrypoint; `cube.mjs` is the
cubie model; `solver.mjs` is the search. See NOTICE for the upstream
attributions (cubejs / Kociemba, MIT) and LICENSE for this entry's licence.
