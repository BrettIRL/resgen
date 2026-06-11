import { describe, test, expect, beforeEach, afterEach, vi } from "vitest";
import * as readline from "readline";
import { confirmOverwrite } from "../src/lib/confirm.js";

vi.mock("readline", () => ({
  createInterface: vi.fn(),
}));

const mockedCreateInterface = vi.mocked(readline.createInterface);

const stubRl = (answer: string): void => {
  mockedCreateInterface.mockReturnValue({
    question: (_prompt: string, cb: (a: string) => void) => cb(answer),
    close: () => {},
  } as never);
};

const originalIsTTY = process.stdin.isTTY;

beforeEach(() => {
  (process.stdin as { isTTY?: boolean }).isTTY = true;
  mockedCreateInterface.mockReset();
});

afterEach(() => {
  (process.stdin as { isTTY?: boolean }).isTTY = originalIsTTY;
});

describe("confirmOverwrite", () => {
  test("throws in non-TTY environments with a clear message", async () => {
    (process.stdin as { isTTY?: boolean }).isTTY = false;
    await expect(confirmOverwrite("/some/path/file.pdf")).rejects.toThrow(
      /already exists; remove it, pass a different --output, or run interactively/,
    );
  });

  test("returns true for 'y'", async () => {
    stubRl("y");
    await expect(confirmOverwrite("/x")).resolves.toBe(true);
  });

  test("returns true for 'yes'", async () => {
    stubRl("yes");
    await expect(confirmOverwrite("/x")).resolves.toBe(true);
  });

  test("returns true for 'Y' (case insensitive)", async () => {
    stubRl("Y");
    await expect(confirmOverwrite("/x")).resolves.toBe(true);
  });

  test("returns true for input with surrounding whitespace", async () => {
    stubRl("  y  ");
    await expect(confirmOverwrite("/x")).resolves.toBe(true);
  });

  test("returns false for empty input", async () => {
    stubRl("");
    await expect(confirmOverwrite("/x")).resolves.toBe(false);
  });

  test("returns false for 'n'", async () => {
    stubRl("n");
    await expect(confirmOverwrite("/x")).resolves.toBe(false);
  });

  test("returns false for 'nope'", async () => {
    stubRl("nope");
    await expect(confirmOverwrite("/x")).resolves.toBe(false);
  });
});
