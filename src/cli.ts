#!/usr/bin/env node
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import { generateCommand, GenerateArgs } from "./commands/generate.js";
import { previewCommand, PreviewArgs } from "./commands/preview.js";
import { scaffoldCommand, ScaffoldArgs } from "./commands/scaffold.js";
import { validateCommand, ValidateArgs } from "./commands/validate.js";

yargs(hideBin(process.argv))
  .command<GenerateArgs>(
    "generate",
    "Render the resume (PDF by default, or HTML)",
    (y) =>
      y
        .option("data", { alias: "d", default: "data.json", type: "string" })
        .option("template", {
          alias: "t",
          default: "template.ejs",
          type: "string",
        })
        .option("output", {
          alias: "o",
          default: "resume.pdf",
          type: "string",
          coerce: (output: string) => {
            const explicit =
              process.argv.includes("-o") || process.argv.includes("--output");
            if (explicit) return output;
            const filetypeFlag = process.argv.find(
              (a) => a === "-f" || a === "--filetype",
            );
            if (filetypeFlag) {
              const idx = process.argv.indexOf(filetypeFlag);
              const value = process.argv[idx + 1];
              if (value === "html") return "resume.html";
            }
            return output;
          },
        })
        .option("filetype", {
          alias: "f",
          default: "pdf",
          choices: ["pdf", "html"] as const,
          describe: "Output format",
        })
        .option("open", {
          alias: "O",
          type: "boolean",
          default: false,
          describe: "Open the output in the default viewer after writing",
        }),
    generateCommand,
  )
  .command<PreviewArgs>(
    "preview",
    "Start a hot-reloading preview server",
    (y) =>
      y
        .option("data", { alias: "d", default: "data.json", type: "string" })
        .option("template", {
          alias: "t",
          default: "template.ejs",
          type: "string",
        })
        .option("port", { alias: "p", default: 3000, type: "number" }),
    previewCommand,
  )
  .command<ScaffoldArgs>(
    "scaffold",
    "Generate a barebones data.json",
    (y) =>
      y.option("output", { alias: "o", default: "data.json", type: "string" }),
    scaffoldCommand,
  )
  .command<ValidateArgs>(
    "validate",
    "Validate data.json against the Resume schema",
    (y) =>
      y
        .option("data", { alias: "d", default: "data.json", type: "string" })
        .option("template", {
          alias: "t",
          type: "string",
          describe: "Also dry-run the EJS render to catch template errors",
        }),
    validateCommand,
  )
  .demandCommand(1)
  .help()
  .parse();

