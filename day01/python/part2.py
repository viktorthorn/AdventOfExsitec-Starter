from pathlib import Path

FILE = "input.txt"  # change to "sample.txt" to try the example

path = Path(__file__).with_name(FILE)  # next to this file (as on the server)
if not path.exists():
    path = path.parent.parent / FILE  # or in the day folder
data = path.read_text()

# Write your solution here. The placeholder counts the lines.
answer = len(data.splitlines())

print(answer)  # the last line printed is your answer
