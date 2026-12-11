import test from "node:test";
import assert from "node:assert/strict";
import { validateLockfile } from "../scripts/repair-lockfile.mjs";
const linuxPackages = [
  "@tailwindcss/oxide-linux-x64-gnu",
  "@rolldown/binding-linux-x64-gnu",
  "lightningcss-linux-x64-gnu",
];
function fixture() {
  return {
    lockfileVersion: 3,
    packages: {
      "": { version: "1.0.0" },
      ...Object.fromEntries(
        linuxPackages.map((name) => [
          `node_modules/${name}`,
          {
            version: "1.0.0",
            resolved: "https://example.invalid/test-fixture.tgz",
            integrity: "test-fixture",
            os: ["linux"],
            cpu: ["x64"],
            optional: true,
          },
        ]),
      ),
    },
  };
}
test("rejects versionless optional package that broke Vercel install", () => {
  const lock = fixture();
  lock.packages[
    "node_modules/rolldown/node_modules/@rolldown/binding-linux-x64-gnu"
  ] = { optional: true };
  assert.throws(
    () => validateLockfile(lock, {}),
    /missing or invalid versions/,
  );
});
test("rejects a macOS-only lockfile even when all present versions are valid", () => {
  const lock = fixture();
  delete lock.packages["node_modules/@tailwindcss/oxide-linux-x64-gnu"];
  assert.throws(() => validateLockfile(lock, {}), /Missing complete Linux/);
});
test("accepts complete metadata and rejects manifest drift", () => {
  assert.doesNotThrow(() => validateLockfile(fixture(), {}));
  assert.throws(
    () => validateLockfile(fixture(), { dependencies: { react: "19.3.0" } }),
    /do not match/,
  );
});
