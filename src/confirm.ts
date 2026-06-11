import * as readline from "readline";

export async function confirmOverwrite(path: string): Promise<boolean> {
  if (!process.stdin.isTTY) {
    throw new Error(
      `${path} already exists; remove it, pass a different --output, or run interactively.`,
    );
  }
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stderr,
  });
  return new Promise<boolean>((resolve) => {
    rl.question(`? ${path} already exists. Overwrite? [y/N] `, (answer) => {
      rl.close();
      resolve(/^y(es)?$/i.test(answer.trim()));
    });
  });
}
