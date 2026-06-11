import { describe, test, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { promises as fs } from "fs";
import * as path from "path";
import { fileURLToPath } from "node:url";
import { scaffoldCommand } from "../src/commands/scaffold.js";
import { scaffoldData } from "../src/lib/scaffold-data.js";
import { assertWritable, confirmOverwrite } from "../src/lib/confirm.js";

vi.mock("../src/lib/confirm.js", () => ({
  confirmOverwrite: vi.fn(),
  assertWritable: vi.fn(),
}));

const mockedAssertWritable = vi.mocked(assertWritable);
const mockedConfirm = vi.mocked(confirmOverwrite);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEST_DIR = path.resolve(__dirname, "../.test-tmp/scaffold");
const FIXTURES_DIR = path.join(TEST_DIR, "fixtures");

beforeAll(async () => {
  await fs.mkdir(FIXTURES_DIR, { recursive: true });
});

afterAll(async () => {
  await fs.rm(TEST_DIR, { recursive: true, force: true });
});

beforeEach(() => {
  vi.mocked(confirmOverwrite).mockReset();
  vi.mocked(assertWritable).mockReset();
  vi.mocked(assertWritable).mockResolvedValue(undefined);
  vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("scaffold", () => {
  test("writes the scaffold data to a new file", async () => {
    const out = path.join(FIXTURES_DIR, "writes.json");
    await scaffoldCommand({ output: out } as never);
    const raw = await fs.readFile(out, "utf-8");
    expect(JSON.parse(raw)).toEqual(scaffoldData);
    expect(mockedAssertWritable).toHaveBeenCalledWith(out);
  });

  test("user says yes: file is overwritten with scaffold data", async () => {
    const out = path.join(FIXTURES_DIR, "yes.json");
    await fs.writeFile(out, "stale contents");
    mockedConfirm.mockResolvedValue(true);

    await scaffoldCommand({ output: out } as never);

    expect(await fs.readFile(out, "utf-8")).toBe(
      JSON.stringify(scaffoldData, null, 2) + "\n",
    );
    expect(mockedAssertWritable).toHaveBeenCalledWith(out);
  });

  test("user says no: assertWritable handles the abort, file unchanged", async () => {
    const out = path.join(FIXTURES_DIR, "no.json");
    const original = "original contents";
    await fs.writeFile(out, original);
    mockedAssertWritable.mockImplementation(() => {
      throw new Error("__exit__");
    });

    await expect(scaffoldCommand({ output: out } as never)).rejects.toThrow(
      "__exit__",
    );
    expect(mockedAssertWritable).toHaveBeenCalledWith(out);
    expect(await fs.readFile(out, "utf-8")).toBe(original);
  });
});
