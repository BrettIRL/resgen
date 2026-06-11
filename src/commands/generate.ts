import { promises as fs } from "fs";
import { Arguments } from "yargs";
import { render } from "../render";
import { pdfToFile } from "../pdf";
import { confirmOverwrite } from "../confirm";

export type Filetype = "pdf" | "html";

export interface GenerateArgs {
  data: string;
  template: string;
  output: string;
  filetype: Filetype;
}

export async function generateCommand(
  argv: Arguments<GenerateArgs>,
): Promise<void> {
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

  const html = await render(argv.data, argv.template);

  if (argv.filetype === "html") {
    await fs.writeFile(argv.output, html);
    console.log(`HTML written to ${argv.output}`);
    return;
  }

  await pdfToFile(html, argv.output);
  console.log(`PDF generated successfully at ${argv.output}`);
}
