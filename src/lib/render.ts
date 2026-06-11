import { promises as fs } from "fs";
import ejs from "ejs";
import { Resume } from "./types.js";

export function renderString(template: string, data: unknown): string {
  return ejs.render(template, data as Record<string, unknown>);
}

export async function render(dataPath: string, templatePath: string): Promise<string> {
  const dataRaw = await fs.readFile(dataPath, "utf-8");
  const data: Resume = JSON.parse(dataRaw);
  const template = await fs.readFile(templatePath, "utf-8");
  return renderString(template, data);
}
