#!/usr/bin/env node
import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import { generateCommand, GenerateArgs } from "./commands/generate";
import { previewCommand, PreviewArgs } from "./commands/preview";
import { scaffoldCommand, ScaffoldArgs } from "./commands/scaffold";

yargs(hideBin(process.argv))
  .command<GenerateArgs>(
    "generate",
    "Render the resume PDF",
    (y) =>
      y
        .option("data", { alias: "d", default: "data.json", type: "string" })
        .option("template", {
          alias: "t",
          default: "template.ejs",
          type: "string",
        })
        .option("output", { alias: "o", default: "resume.pdf", type: "string" }),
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
  .demandCommand(1)
  .help()
  .parse();
