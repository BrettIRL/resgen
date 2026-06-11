import { describe, test, expect, beforeEach, afterEach } from "vitest";
import { promises as fs } from "fs";
import * as os from "os";
import * as path from "path";
import { validate } from "../src/lib/validate.js";

let tmpDir: string;

const validResume = {
  name: "Test User",
  links: [{ name: "email", url: "mailto:test@example.com", icon: "data:..." }],
  currentRole: "Engineer",
  experience: "x",
  technologies: "y",
  blurb: { title: "t", description: "d" },
  workExperience: [
    {
      title: "Job",
      company: { name: "Co", url: "https://co.com" },
      startDate: "Jan 2024",
      endDate: "Present",
      duration: "1y",
      industry: "Tech",
      skills: ["JS"],
      highlights: ["did stuff"],
    },
  ],
  projects: [
    { title: "P", url: "https://p.com", description: "d", skills: ["JS"] },
  ],
  additional: [{ title: "t", description: "d" }],
};

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "resgen-validate-"));
});

afterEach(async () => {
  await fs.rm(tmpDir, { recursive: true, force: true });
});

async function writeData(name: string, data: unknown): Promise<string> {
  const p = path.join(tmpDir, name);
  await fs.writeFile(p, JSON.stringify(data));
  return p;
}

async function writeRaw(name: string, contents: string): Promise<string> {
  const p = path.join(tmpDir, name);
  await fs.writeFile(p, contents);
  return p;
}

describe("validate", () => {
  test("valid minimal resume returns no errors", async () => {
    const p = await writeData("valid.json", validResume);
    const errors = await validate(p);
    expect(errors).toEqual([]);
  });

  test("valid resume with template returns no errors", async () => {
    const p = await writeData("valid.json", validResume);
    const t = await writeRaw("t.ejs", "<h1><%= name %></h1>");
    const errors = await validate(p, t);
    expect(errors).toEqual([]);
  });

  test("missing required top-level key reports one error", async () => {
    const broken = { ...validResume };
    delete (broken as Record<string, unknown>).workExperience;
    const p = await writeData("broken.json", broken);
    const errors = await validate(p);
    expect(errors).toHaveLength(1);
    expect(errors[0].path).toBe("workExperience");
    expect(errors[0].message).toBe("Missing required field");
  });

  test("wrong type at top level", async () => {
    const p = await writeData("broken.json", { ...validResume, name: 123 });
    const errors = await validate(p);
    expect(errors).toHaveLength(1);
    expect(errors[0].path).toBe("name");
    expect(errors[0].message).toMatch(/Expected string/);
  });

  test("null in required string field", async () => {
    const p = await writeData(
      "broken.json",
      { ...validResume, blurb: { title: "t", description: null } },
    );
    const errors = await validate(p);
    expect(errors).toHaveLength(1);
    expect(errors[0].path).toBe("blurb.description");
    expect(errors[0].message).toMatch(/Expected string/);
  });

  test("unknown top-level key", async () => {
    const p = await writeData(
      "broken.json",
      { ...validResume, werkExperience: [] },
    );
    const errors = await validate(p);
    expect(errors).toHaveLength(1);
    expect(errors[0].path).toBe("werkExperience");
    expect(errors[0].message).toMatch(/Unknown field/);
  });

  test("array element wrong type", async () => {
    const p = await writeData(
      "broken.json",
      { ...validResume, links: [{ name: "x", url: 12345, icon: "data:..." }] },
    );
    const errors = await validate(p);
    expect(errors).toHaveLength(1);
    expect(errors[0].path).toBe("links[0].url");
    expect(errors[0].message).toMatch(/Expected string/);
  });

  test("missing nested required field", async () => {
    const p = await writeData("broken.json", {
      ...validResume,
      projects: [{ title: "P", description: "d", skills: [] }],
    });
    const errors = await validate(p);
    expect(errors).toHaveLength(1);
    expect(errors[0].path).toBe("projects[0].url");
    expect(errors[0].message).toBe("Missing required field");
  });

  test("reports multiple errors at once", async () => {
    const p = await writeData("broken.json", {
      ...validResume,
      name: 123,
      blurb: { title: "t", description: null },
      links: [{ name: "x", url: 999, icon: "data:..." }],
    });
    const errors = await validate(p);
    expect(errors.length).toBeGreaterThanOrEqual(3);
    const paths = errors.map((e) => e.path).sort();
    expect(paths).toContain("name");
    expect(paths).toContain("blurb.description");
    expect(paths).toContain("links[0].url");
  });

  test("file does not exist reports a clear error", async () => {
    const p = path.join(tmpDir, "nope.json");
    const errors = await validate(p);
    expect(errors).toHaveLength(1);
    expect(errors[0].path).toBe(p);
    expect(errors[0].message).toMatch(/Could not read file/);
  });

  test("malformed JSON reports a parse error", async () => {
    const p = await writeRaw("bad.json", "{ \"name\": \"x\",, }");
    const errors = await validate(p);
    expect(errors).toHaveLength(1);
    expect(errors[0].message).toMatch(/Invalid JSON/);
  });

  test("bad template reports an EJS render error", async () => {
    const p = await writeData("valid.json", validResume);
    const t = await writeRaw("bad.ejs", "<p><%= typo.field %></p>");
    const errors = await validate(p, t);
    expect(errors).toHaveLength(1);
    expect(errors[0].path).toBe(t);
    expect(errors[0].message).toMatch(/Template render failed/);
  });
});
