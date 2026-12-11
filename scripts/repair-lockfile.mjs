import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  copyFileSync,
  renameSync,
} from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const versionPattern =
  /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

export function validateLockfile(lock, manifest) {
  if (lock.lockfileVersion !== 3 || !lock.packages?.[""])
    throw new Error("Expected an npm version 3 lockfile.");
  const incomplete = Object.entries(lock.packages).filter(
    ([, entry]) => !entry.link && !versionPattern.test(entry.version || ""),
  );
  if (incomplete.length)
    throw new Error(
      `${incomplete.length} lockfile entries have missing or invalid versions. Run npm run repair:lockfile in your VS Code terminal.\n${incomplete.map(([name]) => name).join("\n")}`,
    );
  for (const field of ["dependencies", "devDependencies"]) {
    const expected = manifest[field] || {};
    const actual = lock.packages[""][field] || {};
    if (
      Object.keys(expected).length !== Object.keys(actual).length ||
      Object.entries(expected).some(
        ([name, version]) => actual[name] !== version,
      )
    )
      throw new Error(`Lockfile ${field} do not match package.json.`);
  }
  for (const name of [
    "@tailwindcss/oxide-linux-x64-gnu",
    "@rolldown/binding-linux-x64-gnu",
    "lightningcss-linux-x64-gnu",
  ]) {
    const entry = Object.entries(lock.packages).find(([path]) =>
      path.endsWith(`node_modules/${name}`),
    )?.[1];
    if (
      !entry?.version ||
      !entry.resolved ||
      !entry.integrity ||
      !entry.os?.includes("linux") ||
      !entry.cpu?.includes("x64")
    )
      throw new Error(
        `Missing complete Linux build dependency metadata: ${name}`,
      );
  }
}

function main() {
  const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  if (process.argv.includes("--check")) {
    validateLockfile(
      JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8")),
      manifest,
    );
    console.log(
      "Lockfile valid: package versions and Linux build dependencies checked.",
    );
    return;
  }
  const work = join(root, "work");
  mkdirSync(work, { recursive: true });
  const staging = mkdtempSync(join(work, "lockfile-repair-"));
  try {
    writeFileSync(
      join(staging, "package.json"),
      JSON.stringify(manifest, null, 2) + "\n",
    );
    console.log(
      "Regenerating the lockfile from the official npm registry in an empty staging folder…",
    );
    const result = spawnSync(
      process.platform === "win32" ? "npm.cmd" : "npm",
      [
        "install",
        "--package-lock-only",
        "--ignore-scripts",
        "--include=optional",
        "--registry=https://registry.npmjs.org/",
        "--prefer-online",
        "--no-audit",
        "--no-fund",
        "--fetch-retries=1",
        "--fetch-timeout=30000",
        "--cache",
        join(staging, "cache"),
      ],
      { cwd: staging, stdio: "inherit", shell: process.platform === "win32" },
    );
    if (result.error) throw result.error;
    if (result.status !== 0)
      throw new Error(
        "Registry installation failed. Your existing lockfile and source files were not changed.",
      );
    const repaired = readFileSync(join(staging, "package-lock.json"), "utf8");
    validateLockfile(JSON.parse(repaired), manifest);
    copyFileSync(
      join(root, "package-lock.json"),
      join(work, "package-lock.before-repair.json"),
    );
    writeFileSync(join(root, "package-lock.repaired.json"), repaired);
    renameSync(
      join(root, "package-lock.repaired.json"),
      join(root, "package-lock.json"),
    );
    console.log(
      "Lockfile repaired and validated, including Linux build packages.",
    );
    console.log("Next: npm run build && npm test");
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
