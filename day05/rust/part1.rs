use std::fs;
use std::path::PathBuf;

const FILE: &str = "input.txt"; // change to "sample.txt" to try the example

fn main() {
    let mut path = PathBuf::from(FILE); // in the working directory (as on the server)
    if !path.exists() {
        if let Some(dir) = option_env!("CARGO_MANIFEST_DIR") {
            path = PathBuf::from(dir).join("..").join(FILE); // or in the day folder
        }
    }
    let data = fs::read_to_string(&path).unwrap_or_else(|e| panic!("could not read {}: {e}", path.display()));

    // Write your solution here. The placeholder counts the lines.
    let answer = data.lines().count();

    println!("{answer}"); // the last line printed is your answer
}
