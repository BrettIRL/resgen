import { promises as fs } from "fs";
import { Arguments } from "yargs";
import { scaffoldData } from "../lib/scaffold-data.js";
import { assertWritable } from "../lib/confirm.js";

export interface ScaffoldArgs {
  output: string;
}

export async function scaffoldCommand(argv: Arguments<ScaffoldArgs>): Promise<void> {
  await assertWritable(argv.output);
  await fs.writeFile(argv.output, JSON.stringify(scaffoldData, null, 2) + "\n");
  console.log(`Wrote scaffold data to ${argv.output}`);
}
