# 素材及套件紀錄

本地第一幕候選版。全部遊戲圖像為本次原創製作，無外取遊戲圖庫、音樂、付費 API 或專用 GPU 服務。生成素材依使用者帳戶適用的 [OpenAI 使用條款](https://openai.com/policies/terms-of-use/) 處理，未另行取得獨占性或商標保證。

|項目|來源、製作及用途|
|---|---|
|assets/forest.png|本次內建 ImageGen 原創，月牙、暮色古城、森林石庭及燈籠。原檔 exec-0405d19a-1b1a-4e83-a0e3-3930209a817b.png。WebP 92 用於首頁、地圖、召喚、戰場。|
|assets/cast.png|本次內建 ImageGen 原創雙排角色圖集 exec-e8d4a6d8-248e-4ad1-a1e8-fc250beb8b3c.png。以 ImageMagick 執行 bash tools/import.sh，分格、色鍵、底部對齊，148×148。0–4 燼刃、火漆術師、青羽獵手、鐵杉守望、晨禱者。5–9 夜狼、翼魔、枯骨弩手、赤角屠夫、幽冕鹿王。|
|牌面和介面|專案原創 SVG 花色、HTML 牌階與花點、CSS 邊框。J、Q、K 使用本作角色。採裝置字體，未散布字型。|
|動態與聲音|src/stage.ts 原創 Phaser 程式演出、技能光效、血條。src/sound.ts 原創 Web Audio 音效，振盪器包絡、濾波及噪音，無取樣或樂曲。|
|引擎|[Phaser Studio / Richard Davey](https://github.com/phaserjs/phaser/tree/v3.90.0) Phaser 3.90.0 MIT，及 [EventEmitter3](https://github.com/primus/eventemitter3) MIT，未修改。完整授權隨 public/THIRD_PARTY.txt 散布。|
|開發工具|[Vite](https://github.com/vitejs/vite) 6.4.3 MIT、[TypeScript](https://github.com/microsoft/TypeScript) 5.7.3 Apache-2.0、[Vitest](https://github.com/vitest-dev/vitest) 3.2.6 MIT、[Playwright](https://github.com/microsoft/playwright) 1.56.1 Apache-2.0，僅用於建置或驗證。|

技術選型參考 GDD 第 18 章 R01–03、R08、R28、R31、R35、R37 及 [官方範本的 Phaser 3 版本](https://github.com/phaserjs/template-vite-ts/tree/919be730b40018199a202a8a1c92f6ba3687047b)。未引入範本的遙測、外部作品的程式或受保護音樂。

## 0.2 視覺修訂 · 2026-12-31

- UI by GrimPixel Empire，Cnpaym，[GPE Dark Fantasy UI Starter Kit Free](https://cnpaym.itch.io/gpe-dark-fantasy-ui-starter-kit-free)，原始下載 GPE_Dark_Fantasy_UI_Starter.zip，itch upload 20695482，SHA-256 367d05af7d7937a5428088576b98182b97c1f48201c1f7f02937b1380dcefb4b。作者頁與包內 ReadMe 均標 CC0 / MIT，採 CC0，允許改作及商用。assets/gpe 保存採用的三張素材及作者說明。改色、透明內框、金角與九宮格輸出見 tools/ornaments.mjs。未採用或將 tiopalada 圖像送入模型。
- public/art/dusk.webp、court.webp 由本次內建 ImageGen 原創，來源分別為 exec-29602002-42a0-4416-a33b-c723f7d7da0b.png、exec-2fb8bfa4-f7ca-4fd9-bd22-79cd0416f350.png。用於首頁、選角等背景及戰鬥，轉為 WebP。適用前述 OpenAI 條款，未額外購買素材或算力。
- 原創角色延用 0.1 母圖。actors.png、effects.png、icons.png 為本專案動作合成、特效與像素圖示。牌面、翼章、血條、音效包絡為專案原創。新增箭、火、盾、碎片、高品質召喚聲，未新增音樂。
- [@napi-rs/canvas 0.1.80](https://github.com/Brooooooklyn/canvas) MIT，開發期編譯工具，未隨靜態遊戲散布。評估 [Sprite Fusion Pixel Snapper](https://github.com/Hugo-Dz/spritefusion-pixel-snapper) MIT，未找到 GitHub 最新 release 且環境缺 Rust。Pixelorama v1.2.5 有 Linux 版，此次固定格輸出可重建，未引入手動編輯相依。RexUI 不另建立第二個 UI 事件層。Shattered Pixel Dungeon 僅參考分層概念，未移植程式。
- 比對過 [0x72](https://0x72.itch.io/dungeontileset-ii) 和 [LuizMelo](https://luizmelo.itch.io/fantasy-warrior) 的 CC0 角色候選。尺寸、角色範圍及本作既有造型不同，未取用。沒有混入其他遊戲的資產。

## 0.3 戰場與決策介面 · 2026-12-31

沿用 0.2 的原創母圖、森林、城堡與庭院，不新增第三方資產或模型生成。GPE（CC0）衍生的 gold.png 用於主要操作，舊 frame.png 和 select.png 保留供重建。tools/atlas.mjs 調整全套角色邊光與關節。tools/effects.mjs 生成原創 bolts.png 飛行序列並修改 effects.png 斬擊。src/stage.ts 繪製蓄力與血條，src/sound.ts 使用 Web Audio 合成揮擊、施咒與弓弦聲。無新增音樂或授權費用。
