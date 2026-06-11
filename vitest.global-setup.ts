import { promises as fs } from "fs";
import * as path from "path";

const TMP_DIR = path.resolve(__dirname, ".test-tmp");

export async function setup(): Promise<void> {
  await fs.rm(TMP_DIR, { recursive: true, force: true });
}

export async function teardown(): Promise<void> {
  await fs.rm(TMP_DIR, { recursive: true, force: true });
}
