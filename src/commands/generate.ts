import { Arguments } from "yargs";
import { render } from "../render";
import { pdfToFile } from "../pdf";

export interface GenerateArgs {
  data: string;
  template: string;
  output: string;
}

export async function generateCommand(argv: Arguments<GenerateArgs>): Promise<void> {
  const html = await render(argv.data, argv.template);
  await pdfToFile(html, argv.output);
  console.log(`PDF generated successfully at ${argv.output}`);
}
