import { describe, test, expect, beforeEach, afterEach } from "vitest";
import { confirmOverwrite } from "../src/confirm.js";

const originalIsTTY = process.stdin.isTTY;

beforeEach(() => {
  (process.stdin as { isTTY?: boolean }).isTTY = false;
});

afterEach(() => {
  (process.stdin as { isTTY?: boolean }).isTTY = originalIsTTY;
});

describe("confirmOverwrite", () => {
  test("throws in non-TTY environments with a clear message", async () => {
    await expect(confirmOverwrite("/some/path/file.pdf")).rejects.toThrow(
      /already exists; remove it, pass a different --output, or run interactively/,
    );
  });
});
