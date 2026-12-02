# Advent of Exsitec starter

A starting point for Advent of Code solutions that you submit to Advent of Exsitec. It has days 01 to 12, part 1 and part 2, in Python, JavaScript, TypeScript, C# and Rust, and every file runs the same way on your machine as on the server.

## Getting started

1. Click **Use this template** at the top of this page and create your own repository, then clone it.
2. Put your puzzle input in `dayNN/input.txt` and the example from the puzzle text in `dayNN/sample.txt`.
3. Write your solution in `dayNN/<language>/part1` (and later `part2`) and run it (see below).
4. Paste the whole file into Advent of Exsitec, for the matching day and part.

`input.txt` and `sample.txt` are git-ignored, because Advent of Code asks people not to share their inputs. Keep it that way, or make your repository private.

## Layout

```
day01/
  input.txt                 your puzzle input (git-ignored)
  sample.txt                the example from the puzzle text (git-ignored)
  python/part1.py, part2.py
  javascript/part1.js, part2.js
  typescript/part1.ts, part2.ts
  csharp/part1/Program.cs   (with Day01Part1.csproj)
  csharp/part2/Program.cs   (with Day01Part2.csproj)
  rust/part1.rs, part2.rs   (with Cargo.toml)
day02/ ... day12/
run.js                      runs a solution the way the server does
AdventOfExsitec.slnx        all C# projects, for Visual Studio and Rider
Directory.Build.props       the server's C# build settings, shared by every project
Directory.Build.targets     creates empty dayNN/input.txt and sample.txt when a C# project builds
Cargo.toml                  all Rust packages in one Cargo workspace
```

Delete the languages you don't use. Part 1 and part 2 start out identical; each one is a separate submission.

## The solution files

Each file starts with:

```python
FILE = "input.txt"  # change to "sample.txt" to try the example
```

The file is read into a string (`data`), followed by a spot for your solution and a line that prints the answer. The placeholder answer is the number of lines, so every file runs as it is.

The file is looked for next to the solution file first, which is where the server puts `input.txt`, and then in the day folder. C# looks in the build output folder and then in each folder above it. Rust looks in the working directory (where the server puts it) and then, when built with Cargo, in the day folder. So it does not matter where you run from: the repository root, the day folder or an IDE's Run button.

**Before you submit, set `FILE` back to `"input.txt"`.** The server only has `input.txt`.

## Running

| Language | Command (from the repository root) |
| --- | --- |
| Python | `python day01/python/part1.py` (`python3` on macOS and Linux) |
| JavaScript | `node day01/javascript/part1.js` |
| TypeScript | `node day01/typescript/part1.ts` |
| C# | `dotnet run --project day01/csharp/part1` |
| Rust | `cargo run -r --bin day01-part1` |

For C# you can also open `AdventOfExsitec.slnx` in Visual Studio or Rider, set the day's project as the startup project and press Run.

Each day folder in the solution lists that day's `input.txt` and `sample.txt`. Building creates them empty in the day folder if they are missing, so build the solution once (Ctrl+Shift+B) and then open them from Solution Explorer and paste. Existing files are never touched. Don't use **Add > New Item** on a day folder in the solution: solution folders aren't real folders, so Visual Studio puts the file in the repository root, and every day then reads that same file.

### run.js

```
node run.js <day> <language> [part] [--sample] [--expect <answer>]

node run.js 1 python                  day01/python/part1.py on day01/input.txt
node run.js 1 cs 2 --sample           day01/csharp/part2 on day01/sample.txt
node run.js 3 ts 1 --expect 142       also checks the answer
```

Languages: `python` (`py`), `javascript` (`js`), `typescript` (`ts`), `csharp` (`cs`), `rust` (`rs`).

It runs the file the way the server does: alone in a temporary folder, under the server's file name (`sol.py`, `sol.js`, `sol.ts`, `Program.cs` with the server's project file, or `main.rs` built with `rustc`), with the input as `input.txt` next to it and on stdin. It prints the output, the answer (the last line), the time and the character count. `--sample` gives the program `sample.txt` instead, so you don't need to change `FILE`. If something works with `run.js`, it works on the server.

## What the server expects

- **The answer is the last line of output.** You can print other things before it.
- One file per submission, standard library only: no pip, npm, NuGet or crates.io packages.
- **Python** is 3.12 on the server, so no 3.13+ features.
- **TypeScript** runs with Node's built-in type stripping: no `enum`, `namespace` or parameter properties, and use `import type` for type-only imports. `tsconfig.json` makes the editor point these out.
- **C#** is top-level statements in `Program.cs` on .NET 10, with implicit usings on, nullable warnings off, unsafe code allowed and invariant globalization. `Directory.Build.props` uses the same settings, so if it builds here it builds there.
- **Rust** is one file with a `main` function, built with plain `rustc` (edition 2024, `-C opt-level=3`), not Cargo, so the standard library only. The server has Rust 1.99. `cargo run -r` builds the same way.
- **Shortest** counts the characters of the pasted file (trimmed). The boilerplate counts too, but it is the same for everyone. If you want to golf, read stdin and drop the file lookup: `open(0).read()` in Python, `require('fs').readFileSync(0, 'utf8')` in JavaScript, `Console.In.ReadToEnd()` in C#, `std::io::read_to_string(std::io::stdin()).unwrap()` in Rust.

## Requirements

Only for the languages you use:

- Node 24 or later (also needed for `run.js`)
- Python 3.12 or later
- .NET 10 SDK
- Rust 1.85 or later (from [rustup.rs](https://rustup.rs))

## Editor notes

- **TypeScript types.** Without Node's type definitions the editor underlines `node:fs` and `import.meta.dirname`. Run `npm i --no-save --no-package-lock @types/node` once to fix that. Don't add a `package.json`: without one, Node treats the files exactly as the server does.
- **Line endings.** The server's input uses LF line endings. `.editorconfig` and `.vscode/settings.json` make new files use LF too. If your `input.txt` ends up with CRLF, Python doesn't mind, but splitting on `'\n'` in JavaScript or C# leaves a `'\r'` at the end of each line. `run.js` warns you when that happens.
