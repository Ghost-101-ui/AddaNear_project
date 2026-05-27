import { rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const nextCache = resolve(projectRoot, ".next");
const expectedCache = join(projectRoot, ".next");

if (nextCache !== expectedCache) {
  throw new Error(`Refusing to remove unexpected path: ${nextCache}`);
}

await rm(nextCache, { force: true, recursive: true });
