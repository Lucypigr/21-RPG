# 命牌工程指南

- 僅在 Lucypigr/21-RPG 的工作分支進行開發。保留 README、GDD 原文和他人變更。公開推送、發布、變更 main 須另有授權。
- 先讀 HANDOFF.md、GDD.md 第 4、10、16、19 章與當期目標。第一階段限定低語森林短流程，後續章節另案。
- Node 24，npm ci。Phaser 3.90.0、Vite 6.4.3、TS 5.7.3。純 TS 規則放 src/core，禁止依賴 DOM、Phaser、真實時間或 Math.random。戰鬥固定 20 Hz，渲染只能消費事件。
- npm run check、npm test、npm run build。npx playwright install chromium webkit 後，啟動 npm run preview，另開終端依 docs/ACCEPTANCE.md 執行。WebKit 需要對應的系統依賴。
- 原圖保存在 assets。修改圖集須一併驗證 tools/import.sh 的裁切區、透明邊緣、腳底位置及實際戰鬥。更新 ASSET_CREDITS.md。
- 更動存檔先建立舊版樣本、遷移和回歸案例。保留損壞檔。每階段更新 docs/DEVLOG.md、HANDOFF.md 及驗收紀錄。

## 第一幕視覺修訂 0.2

- 沿用 docs/ART.md 的固定像素格、介面邊框、色盤及腳底規格。修改後執行 npm run art 並驗證圖集、角色接縫與動態。不要把高解析背景和中文字降成角色像素密度。
- 舊版實際測試存檔在 tests/saves。用 node tools/profile.mjs 比較普通雙人與六人首領；以 tools/play.mjs 重跑實際流程。錄影開銷和無錄影測量分列。
- 不混用外部介面包。保留素材作者條款、來源與取得日期，禁止把 tiopalada 的素材提供給生成工具。
