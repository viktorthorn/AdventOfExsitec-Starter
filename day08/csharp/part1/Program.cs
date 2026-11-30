var FILE = "input.txt"; // change to "sample.txt" to try the example

// Look in the program's folder, then in each folder above it: this finds the
// file next to the program on the server and in the day folder on your machine.
var dir = AppContext.BaseDirectory;
while (!File.Exists(Path.Combine(dir, FILE)))
    dir = Path.GetDirectoryName(dir) ?? throw new FileNotFoundException($"Could not find {FILE}");
var data = File.ReadAllText(Path.Combine(dir, FILE));

// Write your solution here. The placeholder counts the lines.
var answer = data.TrimEnd().Split('\n').Length;

Console.WriteLine(answer); // the last line printed is your answer
