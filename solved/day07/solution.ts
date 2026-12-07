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
function part1(): object {
  let instructions = {};
  let facts = {};
  for(let line of lines){
    const key = line.split(" ")[0];
    if (line.includes(" is at ")){
      const coord = line.split(" ")[3];
      const localX = parseInt(coord.split(',')[0]);
      const localY = parseInt(coord.split(',')[1]);
      instructions[key] = {"type": "exact", "value": coord, "x": localX, "y": localY};
      facts[key] = {"x": localX, "y": localY};
    } else if (line.includes(" from ")){
      const vector = line.split(' ')[2];
      const localX = parseInt(vector.split(',')[0]);
      const localY = parseInt(vector.split(',')[1]);
      const from = line.split(' ')[4];
      instructions[key] = {"type": "vector", "value": vector + " from " + from, "x": localX, "y": localY, "from": from};
    } else if (line.includes(" is between ")){
      const from = line.split(" ")[3];
      const to = line.split(" ")[5];
      instructions[key] = {"type": "between", "value": from + " and " + to, "from": from, "to": to};
    } else {
      console.log("@@@@ NEW PATTERN: " + line);
    }
  }
  // Build the sequence that must be resolvable
  while (facts["SHOVEL"] === undefined){
    const unresolved = Object.keys(instructions).filter(k => !(k in facts));
    for(let key of unresolved){
      if (instructions[key].type === "vector"){
        const dependsFrom = instructions[key].from;
        if (facts[dependsFrom] !== undefined){
          facts[key] = {'x': facts[dependsFrom].x + instructions[key].x, 'y': facts[dependsFrom].y + instructions[key].y};
        }
      } else if (instructions[key].type === "between"){
        const dependsFrom = instructions[key].from;
        const dependsTo = instructions[key].to;
        if (facts[dependsFrom] !== undefined && facts[dependsTo] !== undefined){
          const localX = (facts[dependsFrom].x + facts[dependsTo].x) / 2;
          const localY = (facts[dependsFrom].y + facts[dependsTo].y) / 2;
          facts[key] = {'x': localX, 'y': localY};
        }
      }
    }
  }
  return facts["SHOVEL"];
}

// Part 2
function part2(): object {
  let facts = {};
    let instructions = {};
  for(let line of lines){
    let key = line.split(" ")[0];
    if (instructions[key] === undefined) instructions[key] = [];
    if (line.includes(" is at ")){
      const coord = line.split(" ")[3];
      const localX = parseInt(coord.split(',')[0]);
      const localY = parseInt(coord.split(',')[1]);
      instructions[key].push({"type": "exact", "value": coord, "x": localX, "y": localY});
      facts[key] = {"x": localX, "y": localY};
    } else if (line.includes(" from ")){
      const vector = line.split(' ')[2];
      const localX = parseInt(vector.split(',')[0]);
      const localY = parseInt(vector.split(',')[1]);
      const from = line.split(' ')[4];
      instructions[key].push({"type": "vector", "value": vector + " from " + from, "x": localX, "y": localY, "from": from});

      // include reverse vectors because a from b doesn't require b from a to exist;  duplicates won't hurt with lists of instructions
      if(instructions[from] === undefined) instructions[from] = [];
      instructions[from].push({"type": "vector", "value": "reverse " + vector + " from " + key, "x": localX * -1, "y": localY * -1, "from": key});
    } else if (line.includes(" is between ")){
      const from = line.split(" ")[3];
      const to = line.split(" ")[5];
      instructions[key].push({"type": "between", "value": from + " and " + to, "from": from, "to": to});

      // include reflections so that we can resove from any 2 known points of a,b,c
      if(instructions[from] === undefined) instructions[from] = [];
      if(instructions[to] === undefined) instructions[to] = [];
      instructions[from].push({"type": "reflection", "reflect": key, "to": to});
      instructions[to].push({"type": "reflection", "reflect": key, "to": from});
    } else {
      console.log("@@@@ NEW PATTERN: " + line);
    }
  }

  // check for substitutions 
  // -- two reflections where reflect is equal and to is not
  // -- two reflections where to is equal and reflect is not
  // -- two vectors targeting the same node
  // examples from the list:
  /* 
  SRM: [
    { type: 'reflection', reflect: 'BMS', to: 'BWVDJN' },
    { type: 'reflection', reflect: 'VBSJJT', to: 'BWVDJN' }
  ],
  BMS = VBSJJT    
  
  JHFWMK: [
    {
      type: 'vector',
      value: 'reverse +56,-177 from RRH',
      x: -56,
      y: 177,
      from: 'RRH'
    },
    {
      type: 'vector',
      value: 'reverse +56,-177 from GK',
      x: -56,
      y: 177,
      from: 'GK'
    }
  ],
  GK = RRH 
  */
  const substitutions = new Set<string>();
  const addSubs = (a: string, b: string) => {
    if (a === b) return;
    const id = [a, b].sort().join("=");
    if (substitutions.has(id)) return;
    substitutions.add(id);
    // 0,0 vector like in the example is a "substitution" -- A resolves as soon as B is known and vice versa
    instructions[a].push({ type: "vector", value: "alias " + b, x: 0, y: 0, from: b });
    instructions[b].push({ type: "vector", value: "alias " + a, x: 0, y: 0, from: a });
  };

  for (const key of Object.keys(instructions)) {
    const list = instructions[key];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const p = list[i], q = list[j];
        if (p.type === "reflection" && q.type === "reflection") {
          if (p.reflect === q.reflect) addSubs(p.to, q.to);       // reflects match but to's don't
          if (p.to === q.to) addSubs(p.reflect, q.reflect);       // to's match but reflects don't
        } else if (p.type === "vector" && q.type === "vector") {
          if (p.x === q.x && p.y === q.y) addSubs(p.from, q.from); // two vectors on the same node
        }
      }
    }
  }

  // Build the sequence that must be resolvable
  while (facts["X"] === undefined){
    const unresolved = Object.keys(instructions).filter(k => !(k in facts));
    const unresolvedCount = unresolved.length;
    for(let key of unresolved){      
      for(let instruction of instructions[key]){
        if (instruction.type === "vector"){
          const dependsFrom = instruction.from;
          if (facts[dependsFrom] !== undefined){
            facts[key] = {'x': facts[dependsFrom].x + instruction.x, 'y': facts[dependsFrom].y + instruction.y};
          }
        } else if (instruction.type === "between"){
          const dependsFrom = instruction.from;
          const dependsTo = instruction.to;
          if (facts[dependsFrom] !== undefined && facts[dependsTo] !== undefined){
            const localX = (facts[dependsFrom].x + facts[dependsTo].x) / 2;
            const localY = (facts[dependsFrom].y + facts[dependsTo].y) / 2;
            facts[key] = {'x': localX, 'y': localY};
          }
        } else if(instruction.type === "reflection") {
          if(facts[instruction.reflect] !== undefined && facts[instruction.to] !== undefined){
            facts[key] = {'x': facts[instruction.reflect].x * 2 - facts[instruction.to].x, 'y': facts[instruction.reflect].y * 2 - facts[instruction.to].y};
          }
        }
      }
    }

    // Parallelograms
    // -- known M between unknown A & B
    // -- matching offsets A->C & B->D (same vector)
    // -- unknown D between C & D
    // -- THEN calc D from D = A + v (A, B, C, D all cancel)
    for (const M of Object.keys(instructions)) {
      if (!(M in facts)) continue;
      for (const bt of instructions[M].filter(d => d.type === "between")) {
        const A = bt.from, B = bt.to;
        for (const ea of instructions[A].filter(d => d.type === "vector")) {
          for (const eb of instructions[B].filter(d => d.type === "vector")) {
            if (ea.x !== eb.x || ea.y !== eb.y) continue;
            const U = ea.from, W = eb.from;
            for (const r of instructions[U]) {
              if (r.type === "reflection" && r.to === W && !(r.reflect in facts)) {
                facts[r.reflect] = { x: facts[M].x - ea.x, y: facts[M].y - ea.y };
              }
            }
          }
        }
      }
    }

    const newUnresolved = Object.keys(instructions).filter(k => !(k in facts));
    // We got stuck
    if (newUnresolved.length === unresolvedCount) {
      console.log("Breaking at " + unresolvedCount + " unresolved with " + Object.keys(facts).length + " facts");
      break;
    }
  }

  // Two categories left:  
  // -- midpoint known, both ends unknown --- SOLVED, parallelograms
  // -- between, one end known midpoint unknown
  return facts["X"];
}

console.log('Part 1:', part1());
console.log('Part 2:', part2());
