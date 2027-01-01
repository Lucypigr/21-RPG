// Keep the author-supplied HTML outside git. Only embed verified game art.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const target = "src/summon.local.js",
  input = process.env.FATE_PREVIEW_HTML;
const manifest = readFileSync("assets/SUMMON.sha256", "utf8")
  .trim()
  .split("\n")
  .map((line) => line.split(" "));
function source() {
  if (input) return readFileSync(input, "utf8");
  if (existsSync(target)) return readFileSync(target, "utf8");
  // Rebuild from the integrated bundle of the published game.
  const bundle = execFileSync(
    "git",
    ["ls-tree", "-r", "--name-only", "origin/gh-pages", "assets"],
    { encoding: "utf8" },
  )
    .split("\n")
    .find((n) => n.endsWith(".js"));
  return execFileSync("git", ["show", "origin/gh-pages:" + bundle], {
    encoding: "utf8",
    maxBuffer: 4e6,
  });
}
const found = new Map();
for (const [url] of source().matchAll(
  /data:image\/png;base64,[A-Za-z0-9+/=]+/g,
)) {
  const sum = createHash("sha256")
    .update(Buffer.from(url.split(",")[1], "base64"))
    .digest("hex");
  found.set(sum, url);
}
writeFileSync(
  target,
  "export default {" +
    manifest
      .map(([hash, name]) => {
        if (!found.has(hash))
          throw Error(
            "Missing approved " +
              name +
              "; set FATE_PREVIEW_HTML to Fatecards-Approved-Preview.html",
          );
        return (
          JSON.stringify(name) + ":" + JSON.stringify(found.get(hash)) + ","
        );
      })
      .join("") +
    "}\n",
);
