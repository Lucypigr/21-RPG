import { readFileSync, writeFileSync } from "node:fs";
const views = {
  home: "首頁",
  choose: "選擇英雄",
  camp: "探險",
  hand: "命牌召喚",
  choice: "三選一",
  team: "編隊與裝備",
  inherit: "命魂承襲",
  solo: "單人戰",
  0: "雙人戰",
  4: "首領戰",
  end: "結算",
};
const data = (file) =>
  "data:image/png;base64," + readFileSync(file).toString("base64");
const html = Object.entries(views)
  .sort(
    ([a], [b]) =>
      [
        "home",
        "choose",
        "camp",
        "hand",
        "choice",
        "team",
        "inherit",
        "solo",
        "0",
        "4",
        "end",
      ].indexOf(a) -
      [
        "home",
        "choose",
        "camp",
        "hand",
        "choice",
        "team",
        "inherit",
        "solo",
        "0",
        "4",
        "end",
      ].indexOf(b),
  )
  .map(([id, title]) => {
    const pics = ["before", "after"]
      .map(
        (v, i) =>
          "<figure><figcaption>" +
          (i ? "v0.3" : "v0.2") +
          '</figcaption><img src="' +
          data(
            "evidence/" +
              (id === "solo" || id === "0" || id === "4"
                ? v + "chromium" + id
                : (i ? "chromium-390/" : "legacy/") + id) +
              ".png",
          ) +
          '"></figure>',
      )
      .join("");
    return "<section><h2>" + title + "</h2>" + pics + "</section>";
  })
  .join("");
writeFileSync(
  "../Fatecards-v03-compare.html",
  '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>命牌 ‧ 第一幕畫面對照</title><style>body{background:#0e1021;color:#fff1d5;font:16px/1.6 sans-serif;text-align:center;margin:12px auto;max-width:820px}section{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}h2{width:100%;margin:28px 0 0;color:#ffdb93}figure{margin:0;width:48%}img{width:100%;max-width:390px}figcaption{padding:8px}</style><h1>命牌 ‧ 第一幕</h1><p>Chromium 390 × 844　·　種子 3<br>單人戰使用同種子新局，雙人及首領依相同舊存檔在約 2.7 秒取樣</p>' +
    html +
    "</html>",
);
