import { existsSync, readFileSync } from 'node:fs';

const FILE = 'input.txt'; // change to 'sample.txt' to try the example

let path = `${import.meta.dirname}/${FILE}`; // next to this file (as on the server)
if (!existsSync(path)) path = `${import.meta.dirname}/../${FILE}`; // or in the day folder
const data: string = readFileSync(path, 'utf8');

// Write your solution here. The placeholder counts the lines.
const answer: number = data.trimEnd().split('\n').length;

console.log(answer); // the last line printed is your answer
