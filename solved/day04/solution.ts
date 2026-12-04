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
  let lengths: number[] = [];
  for(let line of lines){
    const pattern: string = line.replace(/\?/g, ".");
    let candidates: string[] = [];
    for(let i = 0; i < pattern.length; i++){
      for(let j = i + 1; j <= pattern.length; j++){
        candidates.push(pattern.slice(i, j));
      }
    }
    candidates.sort((a, b) => b.length - a.length);
    while (candidates.length > 0){
      const candidate = candidates.pop()!;
      if (!candidate.includes('.')) {
        let matcher = "";
        let re = new RegExp(pattern);
        while (matcher.length < (2 * pattern.length + 1)) matcher += candidate;
          if (re.test(matcher)){
            // pattern appears in loops of candidate, we have a winner
            lengths.push(candidate.length);
            console.log(pattern + " : " + candidate.length);
            break;
          }
        continue;
      }

      // red (r), orange (o), yellow (y), green (g), blue (b), and violet (v)
      candidates.push(candidate.replace(".", "r"));
      candidates.push(candidate.replace(".", "o"));
      candidates.push(candidate.replace(".", "y"));
      candidates.push(candidate.replace(".", "g"));
      candidates.push(candidate.replace(".", "b"));
      candidates.push(candidate.replace(".", "v"));
    }

  }
  let total = 0;
  lengths.forEach(o => total += o);
  return total;
}

// Part 2
function part2(): number {
  let lengths: number[] = [];
  let longLine = "";
  for(let line of lines){
    longLine += line;
  }
  console.log(longLine.length);
  
  for(let windowSize = 1; windowSize < longLine.length; windowSize++){
    let windows = chunkWindows(longLine, windowSize);
    let validSize = true;
    for(let i = 0; i < windows.length - 1; i++){
      let checkWindow = compareWindows(windows[i], windows[i+1]);
      if (checkWindow === false) {
        validSize = false;
        break;
      }
    }
    if (validSize) return windowSize;
  }
  return 0;
}

function chunkWindows(input: string, windowSize: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < input.length; i += windowSize) {
    out.push(input.slice(i, i + windowSize));
  }
  return out;
}

function compareWindows(a: string, b: string): boolean {
  for(let i = 0; i < a.length && i < b.length; i++){
    if (a[i] === b[i] || a[i] === '?' || b[i] === '?') continue;
    return false
  }
  return true;
}

console.log('Part 1:', part1());
console.log('Part 2:', part2());
