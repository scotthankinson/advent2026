import * as fs from 'fs';
import * as path from 'path';
import RopeSequence from "rope-sequence";

// Allow passing input filename as command line argument for testing
// Usage: npx ts-node src/solution.ts [input-file]
// Default: npx ts-node src/solution.ts (uses input.txt)
// Example: npx ts-node src/solution.ts example.txt
const inputFile = process.argv[2] || 'input.txt';
const input = fs.readFileSync(path.join(__dirname, inputFile), 'utf-8').trim();
const lines = input.split('\n');

// Part 1
function part1(): string {
  const seed: string = lines[0].split(' ')[1];
  const passwordStart: number = parseInt(lines[1].split(' ')[2]);
  const passwordLength: number = parseInt(lines[2].split(' ')[2]);
  // console.log([seed, passwordStart, passwordLength]);
  let workingString: string = seed;
  let step = 1;
  while(workingString.length < (passwordStart + passwordLength)) {
    let segment: string = workingString.substring(step - 1, step - 1 + step);
    let reversed: string = segment.split('').reverse().join('');
    workingString += reversed;
    console.log("Step: " + step + ", " + workingString);
    step += 1;
  }

  return workingString.substring(passwordStart - 1, passwordStart - 1 + passwordLength);
}

// Part 2 -- rope version crashes out at 0%, even more memory will never get there
function part2_rope_attempt(): string {
  // pt 2 -- add 100000000000000 to the password start value
  const seed: string = lines[0].split(' ')[1];
  let passwordStart: number = parseInt(lines[1].split(' ')[2]);
  const passwordLength: number = parseInt(lines[2].split(' ')[2]);
  // console.log([seed, passwordStart, passwordLength]);
  passwordStart += 100000000000000;
  let workingString: RopeSequence<string> = RopeSequence.from(seed.split(''));
  let step = 1;
  while(workingString.length < (passwordStart + passwordLength)) {
    const segment: string = workingString.map(c => c, step - 1, step - 1 + step).join('');
    let reversed: string[] = segment.split('').reverse();
    workingString = workingString.append(reversed);
    if (step % 1000 === 0) {
      const pct = (workingString.length / (passwordStart + passwordLength - 1)) * 100;
      console.log(`Step: ${step}, ${pct.toFixed(2)}%`);
    }
    step += 1;
  }
  console.log(workingString.length);

  return workingString.map(c => c, passwordStart - 1, passwordStart - 1 + passwordLength).join(''); 
  // passwordStart - 1, passwordStart - 1 + passwordLength);
}

// Part 2
function part2_slide_chasing(): string {
  const seed: string = lines[0].split(' ')[1];
  let passwordStart: number = parseInt(lines[1].split(' ')[2]);
  const passwordLength: number = parseInt(lines[2].split(' ')[2]);
  // passwordStart += 100000000000000;
  passwordStart += 100000000;
  /* 
  let guessStep = 1;
  let guessStepLength = seed.length;
  while(guessStepLength < passwordStart + passwordLength) {
    guessStepLength += guessStep;
    guessStep += 1;
  }
  console.log("Guess Step: " + (guessStep - 1));
  */

  // console.log([seed, passwordStart, passwordLength]);
  let workingString: string = seed;
  let step = 1;
  while(workingString.length < (passwordStart + passwordLength)) {
    let segment: string = workingString.substring(step - 1, step - 1 + step);
    let reversed: string = segment.split('').reverse().join('');

    // console.log("Step: " + step + ", " + workingString + " " + reversed);
    workingString += reversed;
    // Example answer is known -- when does it show up?
    
    /*
    const expected = 'edebcaac';
    const windowStart = Math.max(0, workingString.length - step - passwordLength);
    const window = workingString.substring(windowStart, workingString.length - 1);
    const hit = window.indexOf(expected);
    const check = hit === -1 ? '-' : `${expected}@${windowStart + hit + 1}`;   // 1-based start
    */
    const expected = 'edebcaac';
    const windowStart = Math.max(0, workingString.length - step - passwordLength);
    const hit = reversed.indexOf(expected);
    const check = hit === -1 ? '-' : `${expected}@${hit}`;
    if (check !== '-') console.log("Step: " + step + " Segment: " + reversed + ", Check: " + check);
    else console.log("Step: " + step + " Segment: " + reversed);
    /*
    if (step % 1000 === 0) {
      const pct = (workingString.length / (passwordStart + passwordLength - 1)) * 100;
      console.log(`Step: ${step}, ${pct.toFixed(2)}%`);
    }
    */
    
    step += 1;
  }
  console.log("Final step: " + (step - 1));
  console.log(workingString.length);
  return workingString.substring(passwordStart - 1, passwordStart - 1 + passwordLength);
}
function part2(): string {
  const seed: string = lines[0].split(' ')[1];
  let passwordStart: number = parseInt(lines[1].split(' ')[2]);
  const passwordLength: number = parseInt(lines[2].split(' ')[2]);

  passwordStart += 100000000000000;
  let guessStep = 1;
  let guessStepLength = seed.length;
  while(guessStepLength < passwordStart + passwordLength) {
    guessStepLength += guessStep;
    guessStep += 1;
  }
  guessStep -=1; // fix last +1
  let guessLength = seed.length + ((guessStep * (guessStep + 1)) / 2);
  let segmentStart = guessLength - guessStep;
  let post = guessLength - (passwordStart + passwordLength - 1);
  let pre = (passwordStart - 1) - segmentStart;
  let checksum = pre + post + passwordLength === guessStep;
  console.log({seed, passwordStart, passwordLength, guessStep, guessLength, pre, post, checksum});
  
  passwordStart = guessStep + post;
  let result = part2_solver(seed, passwordStart, passwordLength);
  
  console.log(result);
  return result.reflection;
}

function part2_example_solver(seed: string, passwordStart: number, passwordLength: number): any {
  // seed input was 26534389 + 1 modified from passwordStart, this function was how we figured out how to calculate the example
  passwordStart = 26534389 + 1;
  let workingString: string = seed;
  let step = 1;
  while(workingString.length < (passwordStart + passwordLength)) {
    // console.log("Step: " + step);
    // console.log(workingString);
    let segment: string = workingString.substring(step - 1, step - 1 + step);
    let reversed: string = segment.split('').reverse().join('');
    workingString += reversed;
    
    /*
    let carats = "";
    for(let i = 0; i < workingString.length; i++){
      if (i < step - 1) carats += " ";
      else if (i < step - 1 + step) carats += "^";
      else if (i < workingString.length - reversed.length) carats += " ";
      else carats += "v";
    }
    console.log(carats);
    console.log(workingString);
    */
    
    // const expected = 'edebcaac';    
    step += 1;
  }
  const finalStep = step - 1;                                   // undo the post-increment
  const segmentStart = workingString.length - finalStep;        // 0-based start of the final segment
  const password = workingString.substring(passwordStart - 1, passwordStart - 1 + passwordLength);
  // let stars = " ".repeat(passwordIndex);
  // stars += "*".repeat(password.length);
  // console.log(stars);
  let result: any = {};
  result.password = password;
  result.reflection =  result.password.split('').reverse().join('');
  result.seed = seed;
  result.passwordStart = passwordStart;
  result.passwordLength = passwordLength;
  result.straddles = (passwordStart - 1) < segmentStart;        // flag the seam cases
  result.expected = 'edebcaac'; // example expected
  const hit = workingString.indexOf(result.reflection, finalStep - 1);   // search from the ^ window start
  result.reflectionStartsAt = !result.straddles && hit !== -1 && hit + passwordLength - 1 <= 2 * finalStep - 2 ? hit : -1;
  
  return result;
}

function part2_solver(seed: string, passwordStart: number, passwordLength: number): any {
  // see part2_example_solver for the commented out drawing bits that visualized the passwords
  let workingString: string = seed;
  let step = 1;
  while(workingString.length < (passwordStart + passwordLength)) {
    let segment: string = workingString.substring(step - 1, step - 1 + step);
    let reversed: string = segment.split('').reverse().join('');
    workingString += reversed;
    step += 1;
  }
  const password = workingString.substring(passwordStart - 1, passwordStart - 1 + passwordLength);
  
  let result: any = {};
  result.password = password;
  result.reflection =  result.password.split('').reverse().join('');
  return result;
}


console.log('Part 1:', part1());
console.log('Part 2:', part2());



// EXAMPLE SCRATCH  (seed abcde, start 10^14 + 60, L = 8, answer edebcaac)  -- SOLVED, see part2_example_solver
//
// TERMS
//   step N   = actual step number (the post-loop counter is N + 1)
//   step N appends exactly N chars; length after step N = seedLength + N(N+1)/2
//   ^ window = the N chars step N copies from, 0-based indexes N-1 .. 2N-2
//   v segment = the N chars step N appends: the ^ window reversed
//   pre/post = chars before/after the password inside its window or segment
//
// EUREKA (from out_scratch.txt)
//   - Characters never move once written; everything the answer needs is in the final step's ^ window.
//   - Mirror rule: pre + L + post = N, and the password's pre/post under v are the reflection's post/pre under ^.
//   - So: reflection starts at 0-based index (N - 1) + (password's post). Read it from a string only that long, then reverse it.
//   - Check: n = 1,000 (final step 46, password pre 19) → 45 + 19 = 64 = reflectionStartsAt for bedeacce.
//
// EXAMPLE NUMBERS
//   FINAL STEP N = 14,142,136 (segment length = step)
//   password pre 1,749,874 + L 8 + post 12,392,254 = 14,142,136
//   reflection: 0-based 14,142,135 + 12,392,254 = 26,534,389 (1-based 26,534,390), reads caacbede → edebcaac ✓
//   only need ~26.5M chars (step 7,285) instead of 10^14
//
// GOTCHAS
//   - 0-based vs 1-based: passwordStart is 1-based; the indexes above are 0-based.
//   - Loop rule (length < pos + L) runs one step past a gap-0 case (password ending exactly on a step's last char).
//   - Straddles: a password across a seam has no single reflection. The real input's password is fully inside its final segment.
//   - Don't log the full string per step: ~n³/6 chars of output (an 18 GB out.txt).
//
// THINGS WE DIDN'T USE (true, but not needed for the answer)
//   - SLIDE RULE: segment(n+1) = [2 new chars] + segment(n) minus its last char, at every step.
//     Copies inside a segment "slide": offset +2/step, gap -1/step, until they roll off the end.
//   - Streaks of the answer on abcde: 130–252 (offset 0) and 10,874–21,739 (offset 1).
//     STREAK END: end step = 2 × start − L − (start offset); fits 295 streaks on abcdef too.
//   - DEAD LEADS: frequency ranks, GCD/LCM/prime factors of streak starts, "cycle period M" theories.
//
