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
  let segments : string[][] = [];
  let segment: string[] = [];
  for(let line of lines){
    if (line.length === 0) {
      segments.push(segment);
      segment = [];
      continue;
    }
    segment.push(line);
  }
  // last segment didn't hit a newline
  segments.push(segment);
  
  let maps: any[] = [];
  for(let i = 0; i < segments.length; i++){
    let map: any = {};
    for(let y in segments[i]){
      let line = segments[i][y].split('');
      for(let x in line) {
        map[x + ',' + y] = line[x];
      }
    }
    maps.push(map);
  }
  
  let result = 1;
  for (const m of maps) { 
    
    const oneMap = fillMap(m);
    result *= oneMap;
    draw(m);
    console.log("Total Steps: " + oneMap); 
  }

  return result;
}

function fillMap(map: any): number {
  let robots = Object.keys(map).filter(o => map[o] === '@');
  let safeZones = Object.keys(map).filter(o => map[o] === 'S');
  // console.log("Robots: " + robots);
  // console.log("Safe Zones: " + safeZones);
  let steps = 0;
  for(let robot of robots) {
    map[robot] = '.';
    safeZones.forEach(o => map[o] = '.');
    let queue: any = [{position: robot, 'steps': 0}];
    while (queue.length > 0){
      let current = queue.shift();
      if (map[current.position] === '.'){
        map[current.position] = current.steps;
      } else {
        let compare = parseInt(map[current.position]);
        if (compare <= current.steps) continue;
        map[current.position] = current.steps;
      }
      if (safeZones.includes(current.position)) {
        steps += current.steps;
        break;
      }

      const x: number = parseInt(current.position.split(',')[0]);
      const y: number = parseInt(current.position.split(',')[1]);
      const left = (x - 1) + ',' + y;
      const right = (x + 1) + ',' + y;
      const up = x + ',' + (y - 1);
      const down = x + ',' + (y + 1);
      if (map[left] === '.') queue.push({position: left, steps: current.steps + 1});
      if (map[right] === '.') queue.push({position: right, steps: current.steps + 1});
      if (map[up] === '.') queue.push({position: up, steps: current.steps + 1});
      if (map[down] === '.') queue.push({position: down, steps: current.steps + 1});
    }
  }
  return steps;
}

// Part 2
function part2(): number {
  let segments : string[][] = [];
  let segment: string[] = [];
  for(let line of lines){
    if (line.length === 0) {
      segments.push(segment);
      segment = [];
      continue;
    }
    segment.push(line);
  }
  // last segment didn't hit a newline
  segments.push(segment);
  
  let maps: any[] = [];
  for(let i = 0; i < segments.length; i++){
    let map: any = {};
    for(let y in segments[i]){
      let line = segments[i][y].split('');
      for(let x in line) {
        map[x + ',' + y] = line[x];
      }
    }
    maps.push(map);
  }
  
  let result = 1;
  let rankingMaps = buildRankingMap();
  for (let i = 0; i < maps.length; i++) { 
    
    const oneMap = broadcastChains(maps[i], rankingMaps[i]);
    result *= oneMap;
    draw(maps[i]);
    console.log("Total Steps: " + oneMap); 
  }

  return result;
}

const VALID_MOVES = ['.', 'S'];

function broadcastChains(map: any, rankingMap: any): number {
  const originalRobots = Object.keys(map).filter(o => map[o] === '@')
  let queue: any[] = [{path: '', rank: gradeMap(map, rankingMap, ''), robots: originalRobots}]; 
  originalRobots.forEach(o => map[o] = '.');
  // don't re-explore visited configurations
  let visited: Set<string> = new Set<string>();
  let loops = 0;
  do {  
    loops += 1;
    // is queue sort fast enough?
    queue.sort((a, b) => a.rank - b.rank);
    let {path, rank, robots} = queue.shift();
    if (loops % 1000 === 0) console.log("Queue depth: " + queue.length + ", " + path + ", length: " + path.length);
    
    // console.log("Evaluating Path " + path + " at rank " + rank + ", queue at depth: " + queue.length);
    let mapCopy = { ...map };
    advanceMap(mapCopy, '', robots); // nothing to check here beyond robot position, it will get advanced at the queue push now
    let newRank = gradeMap(mapCopy, rankingMap, path);
    let newRobots = Object.keys(mapCopy).filter(o => mapCopy[o] === '@');
    if (visited.has(JSON.stringify(newRobots))) continue;
    visited.add(JSON.stringify(newRobots));
    
    // console.log(newRobots);
    let safeZones = Object.keys(mapCopy).filter(o => mapCopy[o] === 'S');
    if (safeZones.length === 0) {
      console.log("Covered all the safe zones at " + path);
      return path.length;
    }

    let valid: Set<string> = new Set<string>();
    for(let robot of newRobots) {
      const x: number = parseInt(robot.split(',')[0]);
      const y: number = parseInt(robot.split(',')[1]);
      const left = (x - 1) + ',' + y;
      const right = (x + 1) + ',' + y;
      const up = x + ',' + (y - 1);
      const down = x + ',' + (y + 1);
      if (VALID_MOVES.includes(mapCopy[left])) valid.add("left");
      if (VALID_MOVES.includes(mapCopy[right])) valid.add("right");
      if (VALID_MOVES.includes(mapCopy[up])) valid.add("up");
      if (VALID_MOVES.includes(mapCopy[down])) valid.add("down");
    }
    
    if (valid.has("left")){
      let queueCopy = { ...map };
      advanceMap(queueCopy, "L", newRobots);
      newRank = gradeMap(queueCopy, rankingMap, path + "L");
      let queueRobots =  Object.keys(queueCopy).filter(o => queueCopy[o] === '@');
      queue.push({path: path + "L", rank: newRank, robots: queueRobots});
    } 
    if (valid.has("right")){
      let queueCopy = { ...map };
      advanceMap(queueCopy, "R", newRobots);
      newRank = gradeMap(queueCopy, rankingMap, path + "R");
      let queueRobots =  Object.keys(queueCopy).filter(o => queueCopy[o] === '@');
      queue.push({path: path + "R", rank: newRank, robots: queueRobots});
    } 
    if (valid.has("up")) {
      let queueCopy = { ...map };
      advanceMap(queueCopy, "U", newRobots);
      newRank = gradeMap(queueCopy, rankingMap, path + "U");
      let queueRobots =  Object.keys(queueCopy).filter(o => queueCopy[o] === '@');
      queue.push({path: path + "U", rank: newRank, robots: queueRobots});
    }
    if (valid.has("down")) {
      let queueCopy = { ...map };
      advanceMap(queueCopy, "D", newRobots);
      newRank = gradeMap(queueCopy, rankingMap, path + "D");
      let queueRobots =  Object.keys(queueCopy).filter(o => queueCopy[o] === '@');
      queue.push({path: path + "D", rank: newRank, robots: queueRobots});
    }
    // console.log(queue);
    // console.log("Queue depth: " + queue.length);
    // if (queue.length > 10) break;
  } while (queue.length > 0);

  return 0;
}

// rejiggered to only move one instruction instead of the whole path and pass in the robots
function advanceMap(map: any, instruction: string, robots: any): void {
  let safeZones = Object.keys(map).filter(o => map[o] === 'S');
  // console.log(robots);
  for(let robot of robots) {
    const x: number = parseInt(robot.split(',')[0]);
    const y: number = parseInt(robot.split(',')[1]);
    const left = (x - 1) + ',' + y;
    const right = (x + 1) + ',' + y;
    const up = x + ',' + (y - 1);
    const down = x + ',' + (y + 1);

    if (instruction === 'L' && VALID_MOVES.includes(map[left])) {
      map[left] = '@';
      if (safeZones.includes(robot)) map[robot] = 'S';
    } else if (instruction === 'R' && VALID_MOVES.includes(map[right])) {
      map[right] = '@';
      if (safeZones.includes(robot)) map[robot] = 'S';
    } else if (instruction === 'U' && VALID_MOVES.includes(map[up])) {
      map[up] = '@';
      if (safeZones.includes(robot)) map[robot] = 'S';
    } else if (instruction === 'D' && VALID_MOVES.includes(map[down])){
      map[down] = '@';
      if (safeZones.includes(robot)) map[robot] = 'S';
    } else {
      map[robot] = '@'; // only occurs on instruction = '';
    }
  }
  // draw(map);
}


// build the map used to evaluate the rank of entries in our search queue from pt1 
// but flip it to go from shelters and not care about robots
function buildRankingMap() : any[] {
  let segments : string[][] = [];
  let segment: string[] = [];
  for(let line of lines){
    if (line.length === 0) {
      segments.push(segment);
      segment = [];
      continue;
    }
    segment.push(line);
  }
  // last segment didn't hit a newline
  segments.push(segment);
  
  let maps: any[] = [];
  for(let i = 0; i < segments.length; i++){
    let map: any = {};
    for(let y in segments[i]){
      let line = segments[i][y].split('');
      for(let x in line) {
        map[x + ',' + y] = line[x];
      }
    }
    maps.push(map);
  }
  
  for (const m of maps) { 
    let robots = Object.keys(m).filter(o => m[o] === '@');
    let safeZones = Object.keys(m).filter(o => m[o] === 'S');
    robots.forEach(o => m[o] = '.');
    safeZones.forEach(o => m[o] = '@');
    const oneMap = fillMap(m);
  }
  return maps
}

function gradeMap(map: any, key: any, path: string): number {
    let score = path.length;
    let robots = Object.keys(map).filter(o => map[o] === '@');
    let maxRobotDist = 0;
    for(let robot of robots) {
      if (key[robot] > maxRobotDist) maxRobotDist = key[robot];
    }
    score += maxRobotDist
    return score;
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

console.log('Part 1:', part1());
console.log('Part 2:', part2());