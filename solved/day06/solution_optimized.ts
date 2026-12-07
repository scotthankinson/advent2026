import * as fs from 'fs';
import * as path from 'path';

// Optimized version of the hand-written day 6 approach, for comparison, by Opus 5.5.
// Same ideas: corners -> center via BFS, Manhattan "rings" from known points,
// footprint filter, corners to break the tie. Differences:
//   - one generic BFS instead of six copies
//   - rings are intersected as candidate lists (filter by distance) instead of
//     painted onto a padded grid and counted
//   - the center tie-break (which candidate lets all 4 corners place) is in code,
//     not a hand-picked index
//
// Usage: npx ts-node solved/day06/solution_optimized.ts [input-file]

const inputFile = process.argv[2] || 'input.txt';
const input = fs.readFileSync(path.join(__dirname, inputFile), 'utf-8').trim();

type Point = { x: number; y: number };
type Graph = Map<string, string[]>;

const FIXED: Record<string, { points: Record<string, Point>; target: string }> = {
  example: { points: { '1': { x: 11, y: 20 }, '2': { x: 10, y: 22 }, '3': { x: 12, y: 20 } }, target: '7' },
  input:   { points: { '1': { x: 47, y: 30 }, '2': { x: 29, y: 59 }, '3': { x: 56, y: 35 } }, target: '2026' },
};

function parse(text: string): Graph {
  const adj = new Map<string, Set<string>>();
  const link = (a: string, b: string) => {
    if (!adj.has(a)) adj.set(a, new Set());
    adj.get(a)!.add(b);
  };
  for (const line of text.split('\n')) {
    const [id, rest] = line.split('-');
    for (const other of rest.split(',')) {
      link(id, other);
      link(other, id);
    }
  }
  const graph: Graph = new Map();
  adj.forEach((set, id) => graph.set(id, [...set]));
  return graph;
}

// Hop counts from one or more start nodes. Index-based queue avoids O(n) shift().
function bfs(graph: Graph, starts: string[]): Map<string, number> {
  const dist = new Map<string, number>();
  const queue = [...starts];
  for (const s of starts) dist.set(s, 0);
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    const d = dist.get(node)!;
    for (const next of graph.get(node)!) {
      if (!dist.has(next)) {
        dist.set(next, d + 1);
        queue.push(next);
      }
    }
  }
  return dist;
}

const manhattan = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

// All cells exactly r steps from p (the diamond "ring").
function ring(p: Point, r: number): Point[] {
  const cells: Point[] = [];
  for (let dx = -r; dx <= r; dx++) {
    const dy = r - Math.abs(dx);
    cells.push({ x: p.x + dx, y: p.y + dy });
    if (dy !== 0) cells.push({ x: p.x + dx, y: p.y - dy });
  }
  return cells;
}

// Intersection of rings: start from one ring, keep cells at the right distance
// from every other known point. Equivalent to "count === rings.length".
function intersectRings(anchors: { p: Point; r: number }[]): Point[] {
  const [first, ...rest] = [...anchors].sort((a, b) => a.r - b.r); // smallest ring first
  return ring(first.p, first.r).filter(c => rest.every(a => manhattan(c, a.p) === a.r));
}

function solve() {
  const graph = parse(input);
  const n = graph.size;
  const side = Math.sqrt(n);
  const half = (side - 1) / 2;

  // Part 1: farthest light from every corner is the center.
  const corners = [...graph.keys()].filter(id => graph.get(id)!.length === 2);
  const cornerDist = bfs(graph, corners);
  let centerId = '';
  cornerDist.forEach((d, id) => { if (d > (cornerDist.get(centerId) ?? -1)) centerId = id; });

  // Part 2
  const { points: fixed, target } = FIXED[inputFile === 'example.txt' ? 'example' : 'input'];
  const fixedIds = Object.keys(fixed);

  // Grid property: dist-to-nearest-corner + dist-to-center is constant,
  // so a BFS from the center isn't needed for the center rings.
  const fromCenter = (id: string) => cornerDist.get(centerId)! - cornerDist.get(id)!;

  // One BFS per node we need distances *to* (hop counts are symmetric).
  const hops = new Map<string, Map<string, number>>();
  for (const id of [target, ...corners]) hops.set(id, bfs(graph, [id]));

  // Center candidates: rings around the fixed lights, then the footprint check.
  const centerCandidates = intersectRings(fixedIds.map(id => ({ p: fixed[id], r: fromCenter(id) })))
    .filter(c => fixedIds.every(id => Math.abs(fixed[id].x - c.x) <= half && Math.abs(fixed[id].y - c.y) <= half));

  // Tie-break: the real center is the one where every corner node fits exactly one
  // corner cell (matching its hop counts to the fixed lights) and all four differ.
  let center: Point | null = null;
  let cornerPos = new Map<string, Point>();
  for (const c of centerCandidates) {
    const cells = [-half, half].flatMap(dx => [-half, half].map(dy => ({ x: c.x + dx, y: c.y + dy })));
    const placed = new Map<string, Point>();
    for (const corner of corners) {
      if (fixed[corner]) { placed.set(corner, fixed[corner]); continue; } // corner is a fixed light (example)
      const fits = cells.filter(cell => fixedIds.every(id => manhattan(cell, fixed[id]) === hops.get(corner)!.get(id)));
      if (fits.length === 1) placed.set(corner, fits[0]);
    }
    const distinct = new Set([...placed.values()].map(p => p.x + ',' + p.y)).size;
    if (placed.size === 4 && distinct === 4) {
      if (center) throw new Error('more than one center fits all four corners');
      center = c;
      cornerPos = placed;
    }
  }
  if (!center) throw new Error('no center candidate fits all four corners');

  // Target: intersect rings from the fixed lights, the center, and the corners.
  const targetHops = hops.get(target)!;
  const known: { p: Point; r: number }[] = [
    ...fixedIds.map(id => ({ p: fixed[id], r: targetHops.get(id)! })),
    { p: center, r: fromCenter(target) },
    ...corners.map(id => ({ p: cornerPos.get(id)!, r: targetHops.get(id)! })),
  ];
  const answers = fixed[target] ? [fixed[target]] : intersectRings(known);
  if (answers.length !== 1) throw new Error(`expected 1 target cell, got ${answers.length}`);

  return {
    part1: centerId,
    part2: `${answers[0].x},${answers[0].y}`,
    stats: { centerCandidates: centerCandidates.length, center },
  };
}

const t0 = process.hrtime.bigint();
const { part1, part2, stats } = solve();
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
console.log('Part 1:', part1);
console.log('Part 2:', part2);
console.log(`(center candidates after footprint: ${stats.centerCandidates}; solved in ${ms.toFixed(1)} ms)`);
