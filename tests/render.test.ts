import { describe, test, expect, beforeAll, afterAll } from "vitest";
import { promises as fs } from "fs";
import * as path from "path";
import { fileURLToPath } from "node:url";
import { render } from "../src/lib/render.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_DIR = path.resolve(__dirname, "../.test-tmp/render");
const FIXTURES_DIR = path.join(TEST_DIR, "fixtures");

beforeAll(async () => {
  await fs.mkdir(FIXTURES_DIR, { recursive: true });
});

afterAll(async () => {
  await fs.rm(TEST_DIR, { recursive: true, force: true });
});

async function writeFixture(name: string, contents: string): Promise<string> {
  const p = path.join(FIXTURES_DIR, name);
  await fs.writeFile(p, contents);
  return p;
}

describe("render", () => {
  test("renders a simple template with data", async () => {
    const dataP = await writeFixture("simple-data.json", JSON.stringify({ name: "Alice" }));
    const tmplP = await writeFixture("simple-tmpl.ejs", "<h1>Hello, <%= name %>!</h1>");
    const html = await render(dataP, tmplP);
    expect(html).toBe("<h1>Hello, Alice!</h1>");
  });

  test("renders array iteration", async () => {
    const dataP = await writeFixture(
      "array-data.json",
      JSON.stringify({ items: ["a", "b", "c"] }),
    );
    const tmplP = await writeFixture(
      "array-tmpl.ejs",
      "<ul><% items.forEach(function(i){ %><li><%= i %></li><% }) %></ul>",
    );
    const html = await render(dataP, tmplP);
    expect(html).toBe("<ul><li>a</li><li>b</li><li>c</li></ul>");
  });

  test("throws on missing data file", async () => {
    const tmplP = await writeFixture("missing-tmpl.ejs", "<h1><%= name %></h1>");
    await expect(render(path.join(FIXTURES_DIR, "nope.json"), tmplP)).rejects.toThrow(
      /ENOENT/,
    );
  });

  test("throws on invalid JSON", async () => {
    const dataP = await writeFixture("bad.json", "{ not valid");
    const tmplP = await writeFixture("bad-tmpl.ejs", "<h1><%= name %></h1>");
    await expect(render(dataP, tmplP)).rejects.toThrow();
  });

  test("renders the real template.ejs with a minimal valid data object", async () => {
    const realTemplate = path.resolve(__dirname, "../template.ejs");
    const dataP = await writeFixture(
      "real.json",
      JSON.stringify({
        name: "Test",
        links: [],
        currentRole: "r",
        experience: "e",
        technologies: "t",
        blurb: { title: "bt", description: "bd" },
        workExperience: [],
        projects: [],
        additional: [],
      }),
    );
    const html = await render(dataP, realTemplate);
    expect(html).toMatch(/^<!DOCTYPE HTML>/);
    expect(html).toContain("Test");
  });
});
