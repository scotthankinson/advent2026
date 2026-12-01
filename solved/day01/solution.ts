import * as fs from 'fs';
import * as path from 'path';

// Allow passing input filename as command line argument for testing
// Usage: npx ts-node src/solution.ts [input-file]
// Default: npx ts-node src/solution.ts (uses input.txt)
// Example: npx ts-node src/solution.ts example.txt
const inputFile = process.argv[2] || 'input.txt';
const input = fs.readFileSync(path.join(__dirname, inputFile), 'utf-8').trim();
const lines = input.split('\n');

// Part 1
function part1(): number {
  const counts = {};
  for(let line of lines){
    if (counts[line]) {
      counts[line] += 1;
    } else {
      counts[line] = 1;
    }
  }
  const top3 = Object.entries(counts).sort(([, a], [, b]) => Number(b) - Number(a)).slice(0, 3).map(([k]) => Number(k));
  console.log(top3);
  return top3[0] * top3[1] * top3[2];
}

// Part 2
function part2(): number {
  const counts = {};
  const  lines = input.split('\n').filter(line => line.trim().length > 0);
  for(let line of lines){
    if (counts[line]) {
      counts[line] += 1;
    } else {
      counts[line] = 1;
    }
  }
  const bot3 = Object.entries(counts).sort(([, a], [, b]) => Number(a) - Number(b)).slice(0, 3).map(([k]) => Number(k));
  console.log(bot3);
  return bot3[0] * bot3[1] * bot3[2];
}

console.log('Part 1:', part1());
console.log('Part 2:', part2());
