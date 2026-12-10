import * as fs from 'fs';
import * as path from 'path';

// Allow passing input filename as command line argument for testing
// Usage: npx ts-node src/solution.ts [input-file]
// Default: npx ts-node src/solution.ts (uses input.txt)
// Example: npx ts-node src/solution.ts example.txt
const inputFile = process.argv[2] || 'input.txt';
const input = fs.readFileSync(path.join(__dirname, inputFile), 'utf-8').trim();
const lines = input.split('\n');

// Part 1 - minesweeper?
function part1(): number {
  let map = {};
  for(let y in lines){
    let line = lines[y].split('');
    for(let x in line) {
      map[x + ',' + y] = line[x];
    }
  }

  draw(map);
  console.log(Object.values(map).filter(v => v === '.').length + " to resolve");
  console.log();

  let unresolvedCount = Object.values(map).filter(v => v === '.').length;
  while(true){
    resolveSinglePass(map);
    draw(map);
    console.log(Object.values(map).filter(v => v === '.').length + " to resolve");
    console.log();
    let localCount = Object.values(map).filter(v => v === '.').length;
    if (localCount === unresolvedCount) break;
    unresolvedCount = localCount;
  }

  return calculatePrintTime(map);
}

function resolveSinglePass(map: any):  { warnings: any; dead: string[] } {
  // Make a copy and work off the clean copy, changes roll back to map for next pass
  // characters are:
  // '.' -- unresolved
  // '#' -- obstructed
  // '|' -- vertical trace
  // '-' -- horizontal trace
  // 'F' -- down and right
  // '7' -- down and left
  // 'L' -- up and right
  // 'J' -- up and left
  // no T junctions

  let snapshot = { ...map };
  let warnings: any = {};
  let dead: string[] = [];
  for(let key of Object.keys(map)){
    if (snapshot[key] !== '.') continue;
    const x: number = parseInt(key.split(',')[0]);
    const y: number = parseInt(key.split(',')[1]);
    const left = (x - 1) + ',' + y;
    const right = (x + 1) + ',' + y;
    const up = x + ',' + (y - 1);
    const down = x + ',' + (y + 1);
    let neighbors: any = {};
    neighbors.open = 0; // open neighbors means we could path that direction
    neighbors.natural = 0; // natural neighbors means something exists this way
    neighbors.locked = 0; // locked neighbors means we have a value AND it points at us
    if (snapshot[left]) {
      neighbors.left = snapshot[left];
      neighbors.natural += 1;
      if (['F','L', '-'].includes(snapshot[left])) neighbors.locked += 1;
      if (!['#', '7', 'J', '|'].includes(snapshot[left])) neighbors.open += 1;
    }
    if (snapshot[right]) {
      neighbors.right = snapshot[right];
      neighbors.natural += 1;
      if (['7','J', '-'].includes(snapshot[right])) neighbors.locked += 1;
      if (!['#', 'F', 'L', '|'].includes(snapshot[right])) neighbors.open += 1;
    }
    if (snapshot[up]){
      neighbors.up = snapshot[up];
      neighbors.natural += 1;
      if (['F','7', '|'].includes(snapshot[up])) neighbors.locked += 1;
      if (!['#', 'L', 'J', '-'].includes(snapshot[up])) neighbors.open += 1;
    }
    if (snapshot[down]) {
      neighbors.down = snapshot[down];
      neighbors.natural += 1;
      if (['L','J', '|'].includes(snapshot[down])) neighbors.locked += 1;
      if (!['#', 'F', '7', '-'].includes(snapshot[down])) neighbors.open += 1;
    }
    
    // neighbors can vary in length because we filter out obstructions
    if (neighbors.open === 0){
      dead.push(key);
      warnings[key] = neighbors;
      continue;
    } else if (neighbors.open === 1){
      dead.push(key);
      warnings[key] = neighbors;
    }  else if (neighbors.locked === 2) {
        // Straight pass-throughs
        if (['F', 'L', '-'].includes(neighbors.left) && ['J','7', '-'].includes(neighbors.right)) map[key] = '-';
        else if (['F', '7', '|'].includes(neighbors.up) && ['J','L', '|'].includes(neighbors.down)) map[key] = '|';
        // Right angles
        else if (['F', 'L', '-'].includes(neighbors.left) && ['J','L', '|'].includes(neighbors.down)) map[key] = '7';
        else if (['7', 'J', '-'].includes(neighbors.right) && ['J','L', '|'].includes(neighbors.down)) map[key] = 'F';
        else if (['F', 'L', '-'].includes(neighbors.left) && ['F','7', '|'].includes(neighbors.up)) map[key] = 'J';
        else if (['7', 'J', '-'].includes(neighbors.right) && ['F','7', '|'].includes(neighbors.up)) map[key] = 'L';
        else warnings[key] = neighbors;
    } else if (neighbors.open === 2) {
      // We know how to flag all 2's
      if(neighbors.right && neighbors.right === '.' && neighbors.down && neighbors.down === '.') {
        // top left corner, both open were ., must be an F
        map[key] = 'F';
      } else if(neighbors.left && neighbors.left === '.' && neighbors.down && neighbors.down == '.') {
        // top right corner, both open were ., must be a 7
        map[key] = '7';
      } else if(neighbors.right && neighbors.right === '.' && neighbors.up && neighbors.up === '.') {
        // bottom left corner, both open were ., must be an L
        map[key] = 'L';
      } else if(neighbors.left && neighbors.left === '.' && neighbors.up && neighbors.up === '.') {
        // bottom right corner, both open were ., must be a J
        map[key] = 'J';
      } else if (neighbors.up === "." && neighbors.down === ".") {
        // left and right are not acccessible
        map[key] = "|";
      } else if (neighbors.left === "." && neighbors.right === '.') {
        // up and down are not accessible
        map[key] = '-';
      } else if(neighbors.locked === 1) { // 1 locked side out of 2 possible open
        if (neighbors.left && ['F', 'L', '-'].includes(neighbors.left) && neighbors.right && neighbors.right === '.'){
          // flows across -- left and right are open and left is locked
          map[key] = '-';
        } else if (neighbors.right && ['7', 'J', '-'].includes(neighbors.right) && neighbors.left && neighbors.left === '.'){
          // flows across -- left and right are open and right is locked
          map[key] = '-';
        } else if (neighbors.down && ['J','L', '|'].includes(neighbors.down) && neighbors.up && neighbors.up === '.'){
          // flows vertical -- up and down are open and down is locked
          map[key] = '|';
        } else if (neighbors.up && ['F','7', '|'].includes(neighbors.up) && neighbors.down && neighbors.down === '.'){
          // flows vertical -- up and down are open and up is locked
          map[key] = '|';
        } else if (neighbors.left && ['F', 'L', '-'].includes(neighbors.left) && neighbors.down && neighbors.down === '.'){
          // right angle -- left and down are open and left is locked
          map[key] = '7';
        } else if (neighbors.left && ['F', 'L', '-'].includes(neighbors.left) && neighbors.up && neighbors.up === '.'){
          // right angle -- left and up are open and left is locked
          map[key] = 'J';
        } else if (neighbors.right && ['7', 'J', '-'].includes(neighbors.right) && neighbors.down && neighbors.down === '.'){
          // right angle -- right and down are open and right is locked
          map[key] = 'F';
        } else if (neighbors.right && ['7', 'J', '-'].includes(neighbors.right) && neighbors.up && neighbors.up === '.'){
          // right angle -- right and up are open and right is locked
          map[key] = 'L';
        } else if (neighbors.left && neighbors.left === '.' && neighbors.down && ['J','L', '|'].includes(neighbors.down)){
          // right angle -- left and down are open and down is locked
          map[key] = '7';
        } else if (neighbors.left && neighbors.left === '.' && neighbors.up && ['F','7', '|'].includes(neighbors.up)){
          // right angle -- left and up are open and up is locked
          map[key] = 'J';
        } else if (neighbors.right && neighbors.right === '.' && neighbors.down && ['J','L', '|'].includes(neighbors.down)){
          // right angle -- right and down are open and down is locked
          map[key] = 'F';
        } else if (neighbors.right && neighbors.right === '.' && neighbors.up && ['F','7', '|'].includes(neighbors.up)){
          // right angle -- right and up are open and up is locked
          map[key] = 'L';
        } else {
          warnings[key] = neighbors;
        } 
      } else {
        warnings[key] = neighbors;
      }
    } else if (neighbors.locked > 2){
      dead.push(key);
      warnings[key] = neighbors;
    } else {
      // no [t]junctions or [+]junctionsallowed, can't resolve until it has fewer sides
      warnings[key] = neighbors;
      continue;
    }
  }
  return { warnings, dead };
}

function calculatePrintTime(map: { [key: string]: string }): number {
  // | takes 2 microseconds to print.
  // - takes 3 microseconds to print.
  // F takes 5 microseconds to print.
  // 7 takes 7 microseconds to print.
  // L takes 11 microseconds to print.
  // J takes 13 microseconds to print.
  let total = 0;
  for(let key of Object.keys(map)) {
    let baseCost = 0;
    if (map[key] === '.') continue;
    if (map[key] === '#') continue;
    if (map[key] === '|') baseCost = 2;
    if (map[key] === '-') baseCost = 3;
    if (map[key] === 'F') baseCost = 5;
    if (map[key] === '7') baseCost = 7;
    if (map[key] === 'L') baseCost = 11;
    if (map[key] === 'J') baseCost = 13;
    const x: number = parseInt(key.split(',')[0]);
    const y: number = parseInt(key.split(',')[1]);
    const positionFactor = 1 + y + (x * 1000);
    total += positionFactor * baseCost;
  }
  return total;
}

// Print a map keyed by "x,y" to the console. Bounds come from the keys,
// so it handles negative or sparse coordinates; missing cells print as `empty`.
function draw(map: { [key: string]: string }, empty = ' '): void {
  const coords = Object.keys(map).map(k => k.split(',').map(Number));
  if (coords.length === 0) return;
  const xs = coords.map(c => c[0]);
  const ys = coords.map(c => c[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const rows: string[] = [];
  for (let y = minY; y <= maxY; y++) {
    let row = '';
    for (let x = minX; x <= maxX; x++) {
      row += map[x + ',' + y] ?? empty;
    }
    rows.push(row);
  }
  console.log(rows.join('\n'));
}

// Part 2
function part2(): number {
  let map = {};
  for(let y in lines){
    let line = lines[y].split('');
    for(let x in line) {
      map[x + ',' + y] = line[x];
    }
  }

  ////////////////////////////////
  // BUILD THE PT2 STARTING PUZZLE
  ////////////////////////////////
  console.log("------------STARTING PUZZLE------------");
  draw(map);
  console.log(Object.values(map).filter(v => v === '.').length + " to resolve");
  console.log();

  let warnings: any = {};
  let invalid: boolean = false;
  let queue: { map: any; guessed: string | null }[] = [{ map, guessed: null }];
  let counter = 0;
  while(queue.length > 0){
    const { map: chosenOne, guessed } = queue.pop()!;
    let chosenOneCopy = { ...chosenOne };
    ({warnings, invalid} = progress_part2(chosenOneCopy));
    // flagged invalid from progress_part2
    if (invalid) continue;

    // possible that we introduced valid closed loops which would mean >1 loop -- walk each placement
    const placed = Object.keys(chosenOneCopy).filter(k => chosenOne[k] === '.' && chosenOneCopy[k] !== '.');
    if (guessed) placed.push(guessed);
    let maxSteps = Object.keys(chosenOneCopy).length;
    maxSteps -= Object.values(chosenOneCopy).filter(v => v === '#').length
    let partial = false;
    for(let test of placed){
      let testResult = walkPath(chosenOneCopy, test);
      if (testResult > 0 && testResult < maxSteps) {
        // partial loop detected
        partial = true;
        break;
      }
    }
    if (partial) continue;

    // was it the chosen one?
    if (Object.values(chosenOneCopy).filter(v => v === '.').length === 0) {
      map = chosenOneCopy;
      break;
    }
    
    // Add new maps to the tail, pop off (LIFO for DFS)
    const sortWarnings = Object.entries(warnings).sort(([, a]: any, [, b]: any) => b.open - a.open || a.locked - b.locked)
    const [key, w] = sortWarnings[sortWarnings.length - 1] as [string, any];
    for (const shape of w.candidates) {
      queue.push({ map: { ...chosenOneCopy, [key]: shape }, guessed: key });
    }

    counter += 1;
    if (counter % 1000 == 0){
      console.log("@@@@ Trying map " + counter);
      // console.log("Aborting after 100000 loops, queue depth: " + queue.length);
      // map = chosenOneCopy;  
      // break; 
    }
  }
  ////////////////////////////////
  // OUTPUT LOGGING AND FINAL CALC
  ////////////////////////////////
  draw(map);
  for (const [key, n] of Object.entries(warnings)) console.log(JSON.stringify({ key, ...(n as object)}));
  console.log(Object.keys(warnings).length);
  
  return calculatePrintTime(map);
}

function progress_part2(map: any): {warnings: any, invalid: boolean} {
  ////////////////////////////////
  // Resolve as much as can be by rules
  ////////////////////////////////  
  let warnings: any = {};
  let dead: string[] = [];
  let unresolvedCount = Object.values(map).filter(v => v === '.').length;
  while(true){
    ({ warnings, dead } = resolveSinglePass(map));
    // draw(map);
    console.log(Object.values(map).filter(v => v === '.').length + " to resolve");
    // console.log();
    let localCount = Object.values(map).filter(v => v === '.').length;
    if (localCount === unresolvedCount) break;
    unresolvedCount = localCount;
  }

  // First dead check -- do we have unconnectable leads?
  if (dead.length > 0) return {warnings, invalid: true};

  ////////////////////////////////
  // Hydrate the neighbor states
  ////////////////////////////////

  // This is the map to leverage for repairing leads -- search options that "close" the loops cleanly
  for(let key of Object.keys(warnings)){
    let openCandidates : string[] = [];
    // closed paths
    if (warnings[key].up && !['-', 'J', 'L', '#'].includes(warnings[key].up)) {
      // up was an open path
      openCandidates.push('up');
    } 
    if (warnings[key].down && !['-','7','F', '#'].includes(warnings[key].down)) {
      // down was an open path
      openCandidates.push('down');
    } 
    if (warnings[key].left && !['|', '7', 'J', '#'].includes(warnings[key].left)) {
      // left wss an open path
      openCandidates.push('left');
    } 
    if (warnings[key].right && !['|', 'F', 'L', '#'].includes(warnings[key].right)) {
      // right was an open path
      openCandidates.push('right');
    }

    // warnings[key].openCandidates = openCandidates;
    let lockedCandidates : string[] = [];
    // locked paths
    if (['F', 'L', '-'].includes(warnings[key].left)) {
      lockedCandidates.push('left');
    } 
    if (['7', 'J', '-'].includes(warnings[key].right)) {
      lockedCandidates.push('right');
    }
    if (['J','L', '|'].includes(warnings[key].down)) {
      lockedCandidates.push('down');
    }
    if (['F','7', '|'].includes(warnings[key].up)) {
      lockedCandidates.push('up');
    }
    // warnings[key].lockedCandidates = lockedCandidates;
    warnings[key].candidates = calcShapes(openCandidates, lockedCandidates);

    // Second dead check -- do we have unconnectable leads?
    if (warnings[key].candidates.length === 0) return {warnings, invalid: true};
  }

  // Third dead check -- if the board was valid, is it all in one loop?
  if (Object.values(map).filter(v => v === '.').length === 0) {
    let maxSteps = Object.keys(map).length;
    maxSteps -= Object.values(map).filter(v => v === '#').length
    const start = Object.keys(map).find(k => map[k] !== '#');
    const takenSteps = walkPath(map, start!);
    if (takenSteps !== maxSteps) return {warnings, invalid: true};
  }
  return {warnings, invalid: false};
}

const SHAPES: { [shape: string]: string[] } = {
  '|': ['up', 'down'],
  '-': ['left', 'right'],
  'F': ['down', 'right'],
  '7': ['down', 'left'],
  'L': ['up', 'right'],
  'J': ['up', 'left'],
};

// translate open and locked shapes into valid symbols
function calcShapes(openCandidates: string[], lockedCandidates: string[]): string[] {
  return Object.keys(SHAPES).filter(shape => {
    const dirs = SHAPES[shape];
    return dirs.every(d => openCandidates.includes(d))
      && lockedCandidates.every(d => dirs.includes(d));
  });
}

function walkPath(map: any, start: string): number {
  let visited: Set<string> = new Set<string>([start]);
  let path: string[] = [start];
  while(path.length > 0) {
    const current = path.shift()!;
    if (map[current] === '.') {
      // partial loop not yet finished
      return -1;
    }
    let x: number = parseInt(current.split(',')[0]);
    let y: number = parseInt(current.split(',')[1]);
    const left = (x - 1) + ',' + y;
    const right = (x + 1) + ',' + y;
    const up = x + ',' + (y - 1);
    const down = x + ',' + (y + 1);
    
    if (map[current] === '7') {
      // left and down
      if (!visited.has(left)) path.push(left);
      if (!visited.has(down)) path.push(down);
      visited.add(left);
      visited.add(down);
    } else if (map[current] === 'F'){
      // right and down
      if (!visited.has(right)) path.push(right);
      if (!visited.has(down)) path.push(down);
      visited.add(right);
      visited.add(down);
    } else if (map[current] === 'J'){
      // left and up
      if (!visited.has(left)) path.push(left);
      if (!visited.has(up)) path.push(up);
      visited.add(left);
      visited.add(up);
    } else if (map[current] === 'L'){
      // right and up
      if (!visited.has(right)) path.push(right);
      if (!visited.has(up)) path.push(up);
      visited.add(right);
      visited.add(up);
    } else if (map[current] === '-'){
      // right and left
      if (!visited.has(right)) path.push(right);
      if (!visited.has(left)) path.push(left);
      visited.add(right);
      visited.add(left);
    } else if (map[current] === '|'){
      // up and down
      if (!visited.has(up)) path.push(up);
      if (!visited.has(down)) path.push(down);
      visited.add(up);
      visited.add(down);
    }
  }

  return visited.size;
}


console.log('Part 1:', part1());
console.log('Part 2:', part2());
