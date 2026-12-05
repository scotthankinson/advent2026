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
  // At most 3 button presses
  const buttons: string[] = lines[0].split(' ').map(o => o.replace('[','').replace(']',''));
  let operations = {};
  for(let button of buttons){
    if (button[0] === "*"){
      operations[button] = {"op": "mult", "value": parseInt(button.replace('*',''))};
    } else if (button[0] === "/"){
      operations[button] = {"op": "div", "value": parseInt(button.replace('/',''))};
    } else if (button.includes("->")){
      operations[button] = {"op": "replace", "from": parseInt(button.split("->")[0]), "to": parseInt(button.split("->")[1])};
    } else if (button === "oct" || button === "bksp") {
      operations[button] = {"op": button};
    } else {
      operations[button] = {"op": "key", "value": parseInt(button)}
    }
  }
  const opNames = Object.keys(operations) as string[];
  const sequences: string[][] = [];
  for (const a of opNames)
    for (const b of opNames)
      for (const c of opNames)
        sequences.push([a, b, c]);
  
  let reachable = new Set<number>();
  sequences.forEach(o => reachable.add(tabulate(o, operations)));
  const total = [...reachable].reduce((sum, n) => sum + n, 0);
  return total;
}

function tabulate(sequence: string[], ops: object): number {
  let display = "0";
  let displayValue = 0;
  while(sequence.length > 0){
    let button: string = sequence.shift()!;
    switch (ops[button].op) {
      case "mult":
        // arg is the multiplier
        displayValue *= ops[button].value;
        display = "" + displayValue;
        break;
      case "div":
        // arg is the divisor
        if (displayValue !== 0){
          displayValue = Math.floor(displayValue / ops[button].value);
        }
        display = "" + displayValue;
        break;
      case "replace": {
        for(let i = 0; i < display.length; i++){
          display = display.replace(ops[button].from, ops[button].to);
        }
        displayValue = parseInt(display);
        break;
      }
      case "oct":
        display = displayValue.toString(8);
        displayValue = parseInt(display);
        break;
      case "bksp":
        if (display.length === 1){
          display = "0";
          displayValue = 0;
        } else {
          display = display.substring(0, display.length - 1);
          displayValue = parseInt(display);
        }
        break;
      default:
        // number key buttons: name is the digit key, like "9"; arg is its value
        if (display === "0"){
          display = button;
          displayValue = parseInt(button);
        } else {
          display += button;
          displayValue = parseInt(display);
        }
        break;
    }
  }
  return displayValue;
}

// Part 2
function part2(): number {
  // Any number of button presses
  const buttons: string[] = lines[0].split(' ').map(o => o.replace('[','').replace(']',''));
  let operations = {};
  for(let button of buttons){
    if (button[0] === "*"){
      operations[button] = {"op": "mult", "value": parseInt(button.replace('*',''))};
    } else if (button[0] === "/"){
      operations[button] = {"op": "div", "value": parseInt(button.replace('/',''))};
    } else if (button.includes("->")){
      operations[button] = {"op": "replace", "from": parseInt(button.split("->")[0]), "to": parseInt(button.split("->")[1])};
    } else if (button === "oct" || button === "bksp") {
      operations[button] = {"op": button};
    } else {
      operations[button] = {"op": "key", "value": parseInt(button)}
    }
  }
  const opNames = Object.keys(operations) as string[];
  
  let reachable = new Set<number>();
  for(let i = 0; i < 100; i++){
    const inSize = reachable.size;
    const startTime: number = Date.now(); 
    sequencesOfPresses(opNames, operations, i, reachable);
    const elapsedSeconds: number = (Date.now() - startTime) / 1000;
    console.log("SIZE: " + i + ", IN: " + inSize + ", OUT: " + reachable.size + ", Elapsed: " + elapsedSeconds.toFixed(2));
    if (inSize === reachable.size) break;
  }  
  
  const total = [...reachable].reduce((sum, n) => sum + n, 0);
  return total;
}

function sequencesOfPresses(
  items: string[],
  operations: object,
  presses: number,
  reachable: Set<number>,
  prefix: string[] = [],
): void {
  // prune any paths that lead to noops or loops in the button sequence because there was a more efficient sequence without the noop, i=13
  let check = 0;
  if (prefix.length > 0){
    check = fancyTabulate(prefix, operations);
    if (check === -1) return;
  }  

  if (prefix.length === presses) {
    reachable.add(check);
    return;
  }
  for (const item of items) {
    prefix.push(item);
    sequencesOfPresses(items, operations, presses, reachable, prefix);
    prefix.pop();
  }
}

function fancyTabulate(sequence: string[], ops: object): number {
  // display at most 4 digits, if an op would cause the displayValue to exceed 4 that press is ignored
  let display = "0";
  let displayValue = 0;
  const screenValues: string[] = ["0"];
  for (const button of sequence) {
    const startValue = display;
    switch (ops[button].op) {
      case "mult":
        // arg is the multiplier
        displayValue *= ops[button].value;
        display = "" + displayValue;
        break;
      case "div":
        // arg is the divisor
        if (displayValue !== 0){
          displayValue = Math.floor(displayValue / ops[button].value);
        }
        display = "" + displayValue;
        break;
      case "replace": {
        for(let i = 0; i < display.length; i++){
          display = display.replace(ops[button].from, ops[button].to);
        }
        displayValue = parseInt(display);
        break;
      }
      case "oct":
        display = displayValue.toString(8);
        displayValue = parseInt(display);
        break;
      case "bksp":
        if (display.length === 1){
          display = "0";
          displayValue = 0;
        } else {
          display = display.substring(0, display.length - 1);
          displayValue = parseInt(display);
        }
        break;
      default:
        // number key buttons: name is the digit key, like "9"; arg is its value
        if (display === "0"){
          display = button;
          displayValue = parseInt(button);
        } else {
          display += button;
          displayValue = parseInt(display);
        }
        break;
    }

   if (display.length > 4 || screenValues.includes(display)) {
    return -1; // prune the tree if we looped back to a previous screen state or a press did nothing, inefficient button presses
   }
   screenValues.push(display);
  }
  return displayValue;
}

console.log('Part 1:', part1());
console.log('Part 2:', part2());
