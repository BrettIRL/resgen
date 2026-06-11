import { promises as fs } from "fs";
import { spawn } from "child_process";
import { Arguments } from "yargs";
import { render } from "../render.js";
import { pdfToFile } from "../pdf.js";
import { confirmOverwrite } from "../confirm.js";

export type Filetype = "pdf" | "html";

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
  } else {
    await pdfToFile(html, argv.output);
    console.log(`PDF generated successfully at ${argv.output}`);
  }

  if (argv.open) {
    openInDefaultViewer(argv.output);
  }
}
