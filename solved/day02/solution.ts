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
  let program = lines[0].split('');
  let position = 0;
  for(let instruction of program){
    position = getNext(instruction, position);
  }

  return position;
}

// Part 2
function part2(): number {
  let program = lines[0].split('');
  let position = 0;
  let first = program[0];
  let counts = {};
  for(let i = 0; i < program.length; i++){
    if (counts[program[i]]){
      counts[program[i]] += 1;
    } else 
      counts[program[i]] = 1;
  }
  // new sequence should be reverse wheel roygbv from the starting letter
  let loop = 'roygbvroygbv'.split('');
  // womp womp, starting letter is always red and reading is hard
  first = 'r';
  let order = '';
  for (let i = loop.length; i >= 0; i--){
    if (loop[i] == first) order += loop[i];
    else if (order.length > 0) order += loop[i];
  }
  order = order.substring(0,6);
  let newProgram = '';
  for(let o of order.split('')){
    newProgram += o.repeat(counts[o]);
  }
  
  for(let instruction of newProgram.split('')){
    position = getNext(instruction, position);
  }

  return position;
}

function getNext(next: string, current: number): number {
  //roygbv
  let loop = 'roygbvroygbv'.split('');
  let currentLetter = loop[current%6];
  let start = -1;
  let end = -1;
  for(let i = 0; i < loop.length; i++){
    if (loop[i] == currentLetter && start < 0){
      start = i;
    } else if (loop[i] == next && start >= 0 && end < 0){
      end = i;
      break;
    }
  }
  let dist = end - start;
  return current + dist;
}

console.log('Part 1:', part1());
console.log('Part 2:', part2());
