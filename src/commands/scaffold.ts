import { promises as fs } from "fs";
import { Arguments } from "yargs";
import { scaffoldData } from "../scaffold-data.js";
import { confirmOverwrite } from "../confirm.js";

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
    const ok = await confirmOverwrite(argv.output);
    if (!ok) {
      console.log("Aborted; file unchanged.");
      process.exit(1);
    }
  }
  await fs.writeFile(argv.output, JSON.stringify(scaffoldData, null, 2) + "\n");
  console.log(`Wrote scaffold data to ${argv.output}`);
}
