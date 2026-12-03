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
  let map = {};
  let maxX = lines[0].length;
  let maxY = lines.length;
  let treeCoords: string[] = [];
  for(let y = 0; y < lines.length; y++){
    for (let x = 0; x < lines[0].length; x++){
      map[x + ',' + y] = lines[y][x];
      if (map[x + ',' + y] === '#') treeCoords.push(x + ',' + y);
    }
  }

  let squareCount = 0;
  for (const coord of treeCoords) {
    const [x, y] = coord.split(",").map(Number);
    squareCount += checkForSquare(map, x, y, Math.max(maxX, maxY));
  }
  return squareCount;
}

function checkForSquare(map, x, y, max): number {
  let count = 0;
  for (let side = 1; side < max - x && side < max - y; side++) {
    let coord1: string = (x + side) + "," + (y + side);
    let coord2: string = (x) + "," + (y + side);
    let coord3: string = (x + side) + "," + (y);
    if (map[coord1] === '#' && map[coord2] === '#' && map[coord3] === '#') count += 1;
  }
  return count;
}

// Part 2
function part2(): number {
    let map = {};
  let maxX = lines[0].length;
  let maxY = lines.length;
  let treeCoords: string[] = [];
  for(let y = 0; y < lines.length; y++){
    for (let x = 0; x < lines[0].length; x++){
      map[x + ',' + y] = lines[y][x];
      if (map[x + ',' + y] === '#') treeCoords.push(x + ',' + y);
    }
  }

  let squareCount = 0;
  for (const coord of treeCoords) {
    const [x, y] = coord.split(",").map(Number);
    squareCount += checkForSquare(map, x, y, Math.max(maxX, maxY));
    squareCount += checkForSquareWithRotation(map, x, y, Math.max(maxX, maxY));
  }
  return squareCount;
}

function checkForSquareWithRotation(map, x, y, max): number {
  let count = 0;
  // produce each vector up to max
  const vectors: [number, number][] = [];
  for (let dy = 1; dy < max; dy++) {
    for (let dx = 1; dx + dy < max; dx++) {
      vectors.push([dx, dy]);
    }
  }
  for (let vector of vectors){
    // rotation vectors need minuses
    // Starting from 2,0 with vector 2,1 should see 4,1 + 3,3 + 1,2 (matches input puzzle)
    let coord1: number[] = [(x + vector[0]), (y + vector[1])];
    let coord2: number[] = [(coord1[0] - vector[1]), coord1[1] + vector[0]];
    let coord3: number[] = [(coord2[0] - vector[0]), coord2[1] - vector[1]];
    if (map[coord1[0] + ',' + coord1[1]] === '#' && map[coord2[0] + ',' + coord2[1]] === '#' && map[coord3[0] + ',' + coord3[1]] === '#') count += 1;
  }
  return count;
}

console.log('Part 1:', part1());
console.log('Part 2:', part2());