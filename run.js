// Runs one solution the way the Advent of Exsitec server does: the file alone
// in a temporary folder (saved as sol.py, sol.js, sol.ts, Program.cs or main.rs), with
// the input as input.txt in that folder and on stdin. Prints the answer (the
// last line of output), the time and the character count.
//
//   node run.js <day> <language> [part] [--sample] [--expect <answer>]
//   node run.js 1 python              day01/python/part1.py on day01/input.txt
//   node run.js 1 cs 2 --sample       day01/csharp/part2 on day01/sample.txt
//   node run.js 1 ts 1 --expect 142   also checks the answer
//
// Languages: python (py), javascript (js), typescript (ts), csharp (cs), rust (rs).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const LANGUAGES = {
  python: { source: 'python/partN.py', file: 'sol.py', run: [process.platform === 'win32' ? 'python' : 'python3', 'sol.py'] },
  javascript: { source: 'javascript/partN.js', file: 'sol.js', run: [process.execPath, 'sol.js'] },
  typescript: { source: 'typescript/partN.ts', file: 'sol.ts', run: [process.execPath, 'sol.ts'] },
  csharp: { source: 'csharp/partN/Program.cs', file: 'Program.cs', run: ['dotnet', path.join('out', 'sol.dll')] },
  rust: { source: 'rust/partN.rs', file: 'main.rs', run: [process.platform === 'win32' ? 'sol.exe' : 'sol'] }, // run from the temporary folder
};
const ALIASES = { py: 'python', js: 'javascript', ts: 'typescript', cs: 'csharp', 'c#': 'csharp', rs: 'rust' };

// How the server builds Rust: plain rustc, no Cargo, warnings hidden.
const RUSTC = ['--edition', '2024', '-C', 'opt-level=3', '-A', 'warnings', '-o', process.platform === 'win32' ? 'sol.exe' : 'sol', 'main.rs'];

// The project file the server generates next to Program.cs.
const CSPROJ = `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <AssemblyName>sol</AssemblyName>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>disable</Nullable>
    <AllowUnsafeBlocks>true</AllowUnsafeBlocks>
    <InvariantGlobalization>true</InvariantGlobalization>
    <SatelliteResourceLanguages>en</SatelliteResourceLanguages>
    <GenerateDocumentationFile>false</GenerateDocumentationFile>
  </PropertyGroup>
</Project>
`;

const USAGE = `Usage: node run.js <day> <language> [part] [--sample] [--expect <answer>]
Example: node run.js 1 python 1 --sample --expect 142
Languages: python (py), javascript (js), typescript (ts), csharp (cs), rust (rs)`;

class Failure extends Error {}
const fail = (message) => { throw new Failure(message); };
const env = { ...process.env, PYTHONDONTWRITEBYTECODE: '1', PYTHONIOENCODING: 'utf-8', DOTNET_NOLOGO: '1', DOTNET_CLI_TELEMETRY_OPTOUT: '1' };
let tempDir = null;

function main(args) {
  const option = (name, takesValue) => {
    const i = args.indexOf(name);
    if (i < 0) return undefined;
    const [, value = ''] = args.splice(i, takesValue ? 2 : 1);
    return value;
  };
  const sample = option('--sample', false) !== undefined;
  const expect = option('--expect', true)?.trim();
  const [dayArg, langArg = '', partArg = '1'] = args;

  const langId = ALIASES[langArg.toLowerCase()] ?? langArg.toLowerCase();
  const lang = LANGUAGES[langId];
  const day = String(Number(dayArg)).padStart(2, '0');
  const part = partArg.replace(/^part/i, '');
  if (!lang || !/^[12]$/.test(part)) fail(USAGE);

  const root = import.meta.dirname;
  const dayDir = path.join(root, `day${day}`);
  const source = path.join(dayDir, lang.source.replace('N', part));
  const inputName = sample ? 'sample.txt' : 'input.txt';
  const inputPath = path.join(dayDir, inputName);
  if (!existsSync(source)) fail(`Not found: ${path.relative(root, source)}\n\n${USAGE}`);
  if (!existsSync(inputPath)) {
    fail(`Not found: ${path.relative(root, inputPath)}\nPut ${sample ? 'the example from the puzzle text' : 'your puzzle input'} there first.`);
  }

  const code = readFileSync(source, 'utf8');
  let input = readFileSync(inputPath, 'utf8');
  if (input.includes('\r\n')) {
    console.warn(`Note: ${inputName} has Windows line endings (CRLF). The server's input has LF, so this run converts them.`);
    input = input.replace(/\r\n/g, '\n');
  }
  if (/FILE\b[^=\n]*=\s*["']sample\.txt/.test(code)) {
    console.warn('Note: FILE is set to "sample.txt", but the server only has input.txt. Set it back before submitting.');
  }

  // C# keeps its folder between runs so that rebuilding is quick. realpath: the
  // compiler prints the long path, os.tmpdir() can be a short 8.3 one.
  const csharp = langId === 'csharp';
  const tmp = realpathSync.native(os.tmpdir());
  const work = csharp
    ? path.join(tmp, 'aoe-starter', `day${day}-part${part}`)
    : (tempDir = mkdtempSync(path.join(tmp, 'aoe-')));
  mkdirSync(work, { recursive: true });
  const target = path.join(work, lang.file);
  if (!existsSync(target) || readFileSync(target, 'utf8') !== code) writeFileSync(target, code);
  writeFileSync(path.join(work, 'input.txt'), input);
  // With --sample the example is also there as sample.txt, so FILE = "sample.txt" works too.
  if (sample) writeFileSync(path.join(work, 'sample.txt'), input);
  else rmSync(path.join(work, 'sample.txt'), { force: true });

  if (csharp) {
    writeFileSync(path.join(work, 'sol.csproj'), CSPROJ);
    console.log('Building...');
    const build = spawnSync('dotnet', ['build', '-c', 'Release', '-o', 'out', '--nologo', '-v', 'q', '-clp:NoSummary'], { cwd: work, env, encoding: 'utf8' });
    if (build.error) fail(`Could not start dotnet: ${build.error.message}`);
    if (build.status !== 0) {
      // MSBuild repeats each error in its summary: show each one once, without the folder.
      const all = (build.stdout + build.stderr).replaceAll(work + path.sep, '').replace(/ \[sol\.csproj\]/g, '');
      const errors = [...new Set(all.split(/\r?\n/).map((l) => l.trim()).filter((l) => /: error /.test(l)))];
      fail(`Build failed:\n${errors.join('\n') || all.trim()}`);
    }
  }

  if (langId === 'rust') {
    console.log('Building...');
    const build = spawnSync('rustc', RUSTC, { cwd: work, env, encoding: 'utf8' });
    if (build.error) fail(`Could not start rustc: ${build.error.message}`);
    if (build.status !== 0) fail(`Build failed:\n${build.stderr.trim()}`);
  }

  const started = performance.now();
  const r = spawnSync(langId === 'rust' ? path.join(work, lang.run[0]) : lang.run[0], lang.run.slice(1), {
    cwd: work, env, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'], maxBuffer: 64 * 1024 * 1024,
  });
  const ms = performance.now() - started;
  if (r.error) fail(`Could not start ${lang.run[0]}: ${r.error.message}`);

  const output = r.stdout.trim();
  if (output) console.log(output);
  if (r.status !== 0) fail(`\nThe program exited with code ${r.status}.`);

  const answer = output.split(/\r?\n/).pop().trim();
  const chars = [...code.replace(/\r\n/g, '\n').trim()].length;
  console.log(`\nAnswer: ${answer}   (${Math.round(ms)} ms including start-up, ${chars} characters)`);
  if (expect !== undefined) {
    if (answer !== expect) fail(`Wrong: expected ${expect}.`);
    console.log('Correct.');
  }
}

try {
  main(process.argv.slice(2));
} catch (e) {
  if (!(e instanceof Failure)) throw e;
  console.error(e.message);
  process.exitCode = 1;
} finally {
  if (tempDir) rmSync(tempDir, { recursive: true, force: true });
}
