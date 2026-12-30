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
