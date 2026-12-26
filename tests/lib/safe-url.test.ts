import { execSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { webUrl } from "../../src/lib/safe-url";

describe("webUrl", () => {
  it("keeps web addresses", () => {
    const url = "https://docs.google.com/document/d/abc/edit?usp=drivesdk";
    expect(webUrl(url)).toBe(url);
  });

  it("drops anything that is not a web address", () => {
    const bad = ["javascript:alert(1)", " JavaScript:alert(1)", "java\nscript:alert(1)", "data:text/html,x", "//evil.example", "", null, undefined];
    for (const url of bad) expect(webUrl(url)).toBeUndefined();
  });

  it("is used for every Drive link in the app (#675)", () => {
    const bare = execSync('grep -rnE "href=\\{[^}]*driveWebUrl" src || true', { encoding: "utf8" })
      .split("\n")
      .filter((line) => line && !line.includes("webUrl("));
    expect(bare).toEqual([]);
  });
});
