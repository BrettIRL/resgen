import { promises as fs } from "fs";
import { spawn } from "child_process";
import { Arguments } from "yargs";
import { render } from "../lib/render.js";
import { pdfToFile } from "../lib/pdf.js";
import { assertWritable } from "../lib/confirm.js";
import { Filetype } from "../lib/types.js";

export interface GenerateArgs {
  data: string;
  template: string;
  output: string;
  filetype: Filetype;
  open: boolean;
}

function openInDefaultViewer(path: string): void {
  let cmd: string;
  let args: string[];
  switch (process.platform) {
    case "darwin":
      cmd = "open";
      args = [path];
      break;
    case "win32":
      cmd = "cmd";
      args = ["/c", "start", "", path];
      break;
    default:
      cmd = "xdg-open";
      args = [path];
  }
  try {
    const child = spawn(cmd, args, { detached: true, stdio: "ignore" });
    child.on("error", (err) => {
      console.error(`Could not open ${path}: ${err.message}`);
    });
    child.unref();
  } catch (err) {
    console.error(`Could not open ${path}: ${(err as Error).message}`);
  }
}

export async function generateCommand(
  argv: Arguments<GenerateArgs>,
): Promise<void> {
  const output = argv.output.includes(".")
    ? argv.output
    : `${argv.output}.${argv.filetype}`;

  await assertWritable(output);

  const html = await render(argv.data, argv.template);

  if (argv.filetype === "html") {
    await fs.writeFile(output, html);
    console.log(`HTML written to ${output}`);
  } else {
    await pdfToFile(html, output);
    console.log(`PDF generated successfully at ${output}`);
  }

  if (argv.open) {
    openInDefaultViewer(output);
  }
}
