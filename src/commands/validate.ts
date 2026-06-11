import { Arguments } from "yargs";
import { validate } from "../lib/validate.js";

export interface ValidateArgs {
  data: string;
  template?: string;
}

export async function validateCommand(
  argv: Arguments<ValidateArgs>,
): Promise<void> {
  const errors = await validate(argv.data, argv.template);
  if (errors.length === 0) {
    console.log(`✓ ${argv.data} is valid`);
    if (argv.template) {
      console.log(`✓ ${argv.template} rendered cleanly`);
    }
    return;
  }
  const plural = errors.length === 1 ? "" : "s";
  console.error(
    `✗ ${argv.data} validation failed (${errors.length} error${plural})`,
  );
  for (const e of errors) {
    console.error(`  - ${e.path}: ${e.message}`);
  }
  process.exit(1);
}
