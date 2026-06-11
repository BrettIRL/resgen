import { promises as fs } from "fs";
import * as path from "path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TMP_DIR = path.resolve(__dirname, ".test-tmp");

export async function setup(): Promise<void> {
  await fs.rm(TMP_DIR, { recursive: true, force: true });
}

export async function teardown(): Promise<void> {
  await fs.rm(TMP_DIR, { recursive: true, force: true });
}
