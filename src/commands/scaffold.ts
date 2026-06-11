import { promises as fs } from "fs";
import { Arguments } from "yargs";
import { scaffoldData } from "../scaffold-data";

export interface ScaffoldArgs {
  output: string;
}

export async function scaffoldCommand(argv: Arguments<ScaffoldArgs>): Promise<void> {
  let exists = false;
  try {
    await fs.access(argv.output);
    exists = true;
  } catch {
    // ENOENT or other - assume does not exist
  }
  if (exists) {
    throw new Error(
      `${argv.output} already exists; remove it or pass --output <other>`,
    );
  }
  await fs.writeFile(argv.output, JSON.stringify(scaffoldData, null, 2) + "\n");
  console.log(`Wrote scaffold data to ${argv.output}`);
}
