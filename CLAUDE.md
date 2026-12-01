# Advent of Code 2026

> **Solving by hand this year.** Don't write or suggest puzzle solutions unless explicitly asked. Help with repo housekeeping, tooling, and debugging questions only. TypeScript syntax help shown in chat is fine; don't edit the solution files.

## Project Structure

```
advent2026/
├── src/              # Current working problem
│   ├── input.txt     # Actual puzzle input
│   ├── example.txt   # Example input from the puzzle
│   └── solution.ts   # Solution code
├── solved/           # Completed solutions
│   └── dayXX/        # Same three files as src/
├── template/         # Clean starting files for a new day
│   ├── solution.ts
│   ├── example.txt
│   └── input.txt
├── package.json
└── tsconfig.json
```

## Conventions

- **Language**: TypeScript, run with ts-node
- **Testing**: Old school: paste the puzzle example into `example.txt`, run against it, compare by eye. No test harness.
- **Input path**: `solution.ts` reads `path.join(__dirname, inputFile)`, so a day runs in place from either `src/` or `solved/dayXX/`
- **tsconfig**: `strict` is on with `noImplicitAny: false`. Target is ES2020, so ES2023+ APIs like `toSorted` aren't typed.

## Running Solutions

```bash
npm test                                   # src/ with example.txt
npm start                                  # src/ with input.txt
npx ts-node src/solution.ts mytest.txt     # src/ with any input file
npm run solved day01                       # a completed day (add example.txt for its example)
```

## Daily Workflow

**Starting a day:** `src/` should already hold clean copies of `template/*`. Paste the input into `src/input.txt` and the example into `src/example.txt`.

**Finishing a day** (both parts done):
1. `mkdir solved/dayXX && cp src/* solved/dayXX/`
2. `cp template/* src/` to reset for the next day
3. Add the day's row to the Solutions table in `README.md`
