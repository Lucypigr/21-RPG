import { readFileSync, writeFileSync } from "node:fs";
const read = (name) => readFileSync("dist/" + name, "utf8");
const data = (name) =>
  "data:image/" +
  name.split(".").pop() +
  ";base64," +
  readFileSync("dist/" + name).toString("base64");
const html = read("index.html");
const css = read(html.match(/href="([^"]+css)"/)[1]).replace(
  /url\(\.\.\/([\w./-]+)\)/g,
  (_, path) => "url(" + data(path) + ")",
);
const code = read(html.match(/src="([^"]+js)"/)[1])
  .replaceAll(/"\.\/(art\/\w+\.png)"/g, (_, path) => JSON.stringify(data(path)))
  .replace(
    /src="\.\/art\/unit\$\{([\w$]+)\}\.png"/,
    'src="${offlineUnits[$1]}"',
  )
  .replaceAll("</script", "<\\/script");
if (
  !code.includes("offlineUnits[") ||
  code.includes("./art/") ||
  !css.includes("data:image/png") ||
  css.includes("url(../")
)
  throw Error("Unexpected build format");
const combined = html
  .replace(/<script .*<\/script>/, "")
  .replace(/<link .*?>/, () => "<style>" + css + "</style>")
  .replace(
    "</body>",
    () =>
      '<script type="module">const offlineUnits=' +
      JSON.stringify(
        Array.from({ length: 10 }, (_, i) => data("art/unit" + i + ".png")),
      ) +
      ";" +
      code +
      "</script><!--" +
      read("THIRD_PARTY.txt") +
      "--></body>",
  );
writeFileSync("../Fatecards.html", combined);
