# Advent of Code 2026 🎄

My solutions for [Advent of Code 2026](https://adventofcode.com/2026) written in TypeScript — solved by hand this year.

## About Advent of Code

Advent of Code is an annual programming challenge created by [Eric Wastl](http://was.tl/). Each day from December 1st through December 25th, a new two-part puzzle is released. These puzzles cover a wide range of computer science concepts and problem-solving techniques.

## Project Structure

```
advent2026/
├── src/              # Current working problem
│   ├── input.txt     # Actual puzzle input
│   ├── example.txt   # Example input for testing
│   └── solution.ts   # Solution code
├── solved/           # Completed solutions
│   └── dayXX/
│       ├── input.txt
│       ├── example.txt
│       └── solution.ts
├── template/         # Clean starting files for a new day
└── CLAUDE.md         # Development conventions
```

## Solutions

| Day | Part 1 | Part 2 | Notes |
|-----|--------|--------|-------|
| [1](https://adventofcode.com/2026/day/1) | ⭐ | ⭐ | |
| [2](https://adventofcode.com/2026/day/2) | ⭐ | ⭐ | Fulminating Farmland — greedy reorder is just reverse wheel from red (`rvbgyo`) |
| [3](https://adventofcode.com/2026/day/3) | ⭐ | ⭐ | Foggy Forest — rotated squares via edge vectors with `dx, dy ≥ 1` so each square is counted once |
| [4](https://adventofcode.com/2026/day/4) | ⭐ | ⭐ | Perilous Pier — length k works iff each column `i % k` has at most one known color; P2 only compares neighbor chunks, which misses `r??g` but passed on this input |
| [5](https://adventofcode.com/2026/day/5) | ⭐ | ⭐ | Brute-forced P2: DFS over press sequences, pruning any prefix whose display repeats or overflows 4 digits; ~6×/length, input converged at length 12 in ~12 min (state-based search over ≤10k displays would be ms) |
| [6](https://adventofcode.com/2026/day/6) | ⭐ | ⭐ | Obscured Airfield — center = farthest from any corner (multi-source BFS); P2 places lights with Manhattan "rings" from known points, but rings overlap along diagonals, so the center was disambiguated by which candidate lets all 4 corners place (hand-picked index on real input) |
| [7](https://adventofcode.com/2026/day/7) | ⭐ | ⭐ | Lava Flows — fixed-point resolver; P2 keeps duplicate definitions and adds reversed vectors, between reflections, proven aliases as `+0,+0` vectors, and parallelogram closure (known midpoint + matching offsets ⇒ far midpoint = M + v) to reach X; see `parallelogram_example.json` |
| [8](https://adventofcode.com/2026/day/8) | ⭐ | ⭐ | P2 start + 10^14 — characters never move once written, so the password is the reversed copy of the final step's `^` window at 0-based `(N − 1) + post`; only ~26.5M chars to build instead of 10^14; see `out_scratch.txt` |
| [9](https://adventofcode.com/2026/day/9) | ⭐ | ⭐ | Peaceful Parlor — minesweeper-style fixed-point resolver tracking `open` (could connect) vs `locked` (points at me) per tile; P2 DFS branches on one most-constrained tile, re-runs the P1 resolver per guess, and prunes dead tiles plus any loop that closes before covering every non-`#` tile |
| [10](https://adventofcode.com/2026/day/10) | ⭐ | ⭐ | Icy Expanse — every robot is sealed in its own chamber with one shelter, so P1 is a BFS per robot; P2 broadcast is A* over the tuple of robot positions (rank = moves + farthest robot's shelter distance, flooded from shelters), visited on positions; children must carry their *own* rank or the visited set locks in longer paths (31→30, 441→439) |

## Running Solutions

### Prerequisites
```bash
npm install
```

### Run a Solution
```bash
# Run current day's solution (src/input.txt)
npm start

# Run with example input (src/example.txt)
npm test

# Run a completed day
npm run solved day01               # or: npm run solved day01 example.txt
```

## Development Workflow

1. Copy puzzle input into `src/input.txt`
2. Copy example from puzzle description into `src/example.txt`
3. Implement solution in `src/solution.ts`
4. Test with example: `npm test`
5. Verify example output matches expected results
6. Run on actual input: `npm start`
7. Submit answer
8. Move `src/*` to `solved/dayXX/`, then copy `template/*` back into `src/`

## Tech Stack

- **Language**: TypeScript
- **Runtime**: Node.js with ts-node
- **Testing**: Run against the puzzle's example input and compare by eye

## Notes

Solutions prioritize:
- ✅ Correctness
- ✅ Readability
- ✅ Clean separation of parsing and logic

Not necessarily optimized for:
- ❌ Speed
- ❌ Memory efficiency
- ❌ Code golf

## License

This is personal challenge code. Feel free to reference, but please solve the puzzles yourself first! 🎅
