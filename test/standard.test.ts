import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("uses the family's standard check unchanged", () => {
  const script = readFileSync("scripts/check-standard.mjs", "utf8").replace(/\r\n/g, "\n");
  expect(createHash("sha256").update(script).digest("hex")).toBe(
    "92606382af40e00e2bc7066de3eea9b834cdf6882caa6e28d7f483fb122b8da4",
  );
});

it("keeps the citation keywords in step with the package", () => {
  const citation = readFileSync("CITATION.cff", "utf8");
  const keywords = [...citation.matchAll(/^ {2}- "(.+)"$/gm)].map((line) => line[1]);
  expect(keywords).toEqual(JSON.parse(readFileSync("package.json", "utf8")).keywords);
});
