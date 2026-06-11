import { describe, test, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { promises as fs } from "fs";
import * as path from "path";
import { fileURLToPath } from "node:url";
import { scaffoldCommand } from "../src/commands/scaffold.js";
import { scaffoldData } from "../src/scaffold-data.js";
import { confirmOverwrite } from "../src/confirm.js";

vi.mock("../src/confirm.js", () => ({
  confirmOverwrite: vi.fn(),
}));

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
  });

  test("user says yes: file is overwritten with scaffold data", async () => {
    const out = path.join(FIXTURES_DIR, "yes.json");
    await fs.writeFile(out, "stale contents");
    mockedConfirm.mockResolvedValue(true);

    await scaffoldCommand({ output: out } as never);

    expect(await fs.readFile(out, "utf-8")).toBe(
      JSON.stringify(scaffoldData, null, 2) + "\n",
    );
    expect(mockedConfirm).toHaveBeenCalledWith(out);
  });

  test("user says no: file unchanged, process.exit(1) called", async () => {
    const out = path.join(FIXTURES_DIR, "no.json");
    const original = "original contents";
    await fs.writeFile(out, original);
    mockedConfirm.mockResolvedValue(false);

    const exitSpy = vi
      .spyOn(process, "exit")
      .mockImplementation((() => {
        throw new Error("__exit__");
      }) as never);

    await expect(scaffoldCommand({ output: out } as never)).rejects.toThrow(
      "__exit__",
    );
    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(await fs.readFile(out, "utf-8")).toBe(original);
  });
});
