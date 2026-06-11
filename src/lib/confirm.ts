import * as readline from "readline";
import { promises as fs } from "fs";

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

export async function assertWritable(path: string): Promise<void> {
  try {
    await fs.access(path);
  } catch {
    return;
  }
  const ok = await confirmOverwrite(path);
  if (!ok) {
    console.log("Aborted; file unchanged.");
    process.exit(1);
  }
}
