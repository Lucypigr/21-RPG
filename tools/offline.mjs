import { readFileSync, writeFileSync } from "node:fs";
const read = (name) => readFileSync("dist/" + name, "utf8");
const data = (name, ext) =>
  "data:image/" +
  ext +
  ";base64," +
  readFileSync("dist/" + name + "." + ext).toString("base64");
const html = read("index.html"),
  bg = data("forest", "webp");
const css = read(html.match(/href="([^"]+css)"/)[1]).replaceAll(
  "../forest.webp",
  bg,
);
const code = read(html.match(/src="([^"]+js)"/)[1])
  .replace('"./forest.webp"', "offlineForest")
  .replace(/"\.\/"+\+([\w$]+\.k)\+"\.png"/, "offlineUnits[$1]")
  .replace(/src="\.\/\$\{([\w$]+)\}\.png"/, 'src="${offlineUnits[$1]}"')
  .replaceAll("</script", "<\\/script");
if (
  !code.includes("offlineForest") ||
  code.split("offlineUnits").length !== 3 ||
  !css.includes(bg)
)
  throw Error("Unexpected build format");
const combined = html
  .replace(/<script .*<\/script>/, "")
  .replace(/<link .*?>/, () => "<style>" + css + "</style>")
  .replace(
    "</body>",
    () =>
      '<script type="module">const offlineForest="' +
      bg +
      '",offlineUnits=' +
      JSON.stringify(Array.from({ length: 10 }, (_, i) => data(i, "png"))) +
      ";" +
      code +
      "</script><!--" +
      read("THIRD_PARTY.txt") +
      "--></body>",
  );
writeFileSync("../Fatecards.html", combined);
