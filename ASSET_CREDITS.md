# 《命牌：無盡征途》第一幕 0.4 素材清單

2026-12-31（台灣）核對。正式圖像只接受可追溯的人類創作、合法素材加工與一般程式繪製。下列來源均從創作者的免費下載項目取得，未使用付費擴充。美術來源依據作者聲明、隨附授權與原始逐格檔案。這些證據無法獨立重建作者的完整創作過程。

## 角色與場景

LuizMelo 下列七個作品頁均標示「No generative AI was used」並在授權欄或作者說明明列 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。允許改色、剪裁、重組、商用和公開再散布，包括原始碼庫及 GitHub Pages。保留實際採用的 PNG 於 assets/studio。檔名與原始下載 SHA-256 對照見 [SOURCES.sha256](assets/SOURCES.sha256)。

|用途|作者與取得頁|itch 上傳 ID|遊戲內改動|
|---|---|---|---|
|燼刃|LuizMelo [Fantasy Warrior](https://luizmelo.itch.io/fantasy-warrior)|3118592|暗紅披風，保留持刀攻擊與刀光|
|火漆術師|LuizMelo [Evil Wizard](https://luizmelo.itch.io/evil-wizard)|2134057|採用紅袍、火焰施法與移動序列|
|青羽獵手|LuizMelo [Huntress 2](https://luizmelo.itch.io/huntress-2)|3326265|持弓攻擊與命中時序配合|
|鐵杉守望|LuizMelo [Hero Knight](https://luizmelo.itch.io/hero-knight)|2015843|藍鋼鎧甲，揮劍與鐵壁護盾|
|晨禱者|LuizMelo [Wizard Pack](https://luizmelo.itch.io/wizard-pack)|15005753|法杖與書本，青色衣袍，施法配合實際治療事件|
|翼魔|LuizMelo [Monsters Creatures Fantasy 2](https://luizmelo.itch.io/monsters-creatures-fantasy-2)|17365709|Bat 飛行、俯衝、受擊及倒下，反向與改色|
|枯骨弩手、赤角屠夫|LuizMelo [Monsters Creatures Fantasy](https://luizmelo.itch.io/monsters-creatures-fantasy)|1948590|骷髏頭部與 Huntress 2 弓手動作合成，骨色調，受傷與死亡用 Skeleton。屠夫採 Goblin 改紅、放大並反向|
|森林、山景、戰場、技能|Luis Zuno / Ansimuz [Legacy Collection](https://ansimuz.itch.io/gothicvania-patreon-collection)|17896595|免費版，作者標示未使用生成式 AI。隨附 [public-license.pdf](assets/studio/Ansimuz-license.pdf) 明列 CC0，可修改與再散布。使用 Gothicvania 的 forest-road-background、Mountain Dusk A、Explosions and Magic 的 Hit、Ground Explosion、EnemyDeath。山林重構為縱向畫面，林道草地結合程式繪製的透視鋪石|
|夜狼、幽冕鹿王|[mmorwynn Forest Animals](https://mmorwynn.itch.io/forest-animals)，模型為 [Quaternius](https://quaternius.com/) CC0|forest-animals.zip|採用 large/wolf 與 large/stag 朝西的原始動畫，分別改成月藍及紫色。反應使用回望動作配合受擊色與後退，非作者獨立受擊序列。鹿王是四足鹿造型。|

Forest Animals 的作者明示「The renderer's code was written with AI assistance. No AI image model drew any of the art」。AI 輔助範圍是渲染器程式碼，動物是已綁定且有動畫的人工作品經一般渲染。包內 README 允許任何商業與非商業專案，禁止把檔案本身作為素材包出售或再散布。因此公開遊戲及其專案只含重新取樣、配色並合併的遊戲圖集與遊戲用頭像，沒有放入原始動物包或發布獨立素材庫。不可將本專案整包美術視為 CC0。

## 介面、音效與執行環境

- UI by GrimPixel Empire / Cnpaym，[GPE Dark Fantasy UI Starter Kit Free](https://cnpaym.itch.io/gpe-dark-fantasy-ui-starter-kit-free)，20695482。頁面明示未使用生成式 AI，隨附 [ReadMe](assets/gpe/ReadMe.txt) 為 CC0 / MIT，採 CC0。原始 GPE_Dark_Fantasy_UI_Starter.zip SHA-256 為 367d05af7d7937a5428088576b98182b97c1f48201c1f7f02937b1380dcefb4b。主要按鈕使用改色 gold.png，另兩款保留供相容建置。
- tools/ornaments.mjs 的 14 個圖示、src/suit.ts 花色、標誌、CSS 點數環、血條和 tools/effects.mjs 的箭、光弧、治療、雷擊均為一般圖形程式，無生成模型或舊插畫取樣。牌階 J/Q/K 已改用文字與花色。系統字型不隨附。
- src/sound.ts 使用 Web Audio 振盪器與噪音合成，無外部音樂或錄音。
- Phaser 3.90.0 與 EventEmitter3 使用 MIT，授權隨 [THIRD_PARTY.txt](public/THIRD_PARTY.txt) 發布。建置端 @napi-rs/canvas 0.1.80、Vite 6.4.3、Vitest 3.2.6 採 MIT，TypeScript 5.7.3、Playwright 1.56.1 採 Apache-2.0。
- 本版正式圖像清單和雜湊在 [PUBLISHED.sha256](assets/PUBLISHED.sha256)。舊版僅保留在 Git 歷史與改版前驗收紀錄。不從歷史圖集還原或製作新素材。

## 0.5 新增來源（2026-12-31 台灣）

LuizMelo 下列四個官方作品頁皆標示「No generative AI was used」以及允許個人及商業使用的 CC0。採用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)，可重製、修改、公開原始檔及 GitHub Pages 發行，不以署名為條件。公開專案只取實際使用的五種動作。每個下載版以 [原始 ZIP 雜湊](assets/SOURCES.sha256) 識別，當次作者聲明是來源依據。沒有使用生成圖像工具。

|來源與作者|檔名|使用位置及修改|
|---|---|---|
|LuizMelo [Hero Knight 2](https://luizmelo.itch.io/hero-knight-2)|hero-knight-2.zip|assets/studio/knight，誓盾破鋒、銀誓衛士，改色及不同形狀的盾牌|
|LuizMelo [Huntress](https://luizmelo.itch.io/huntress)|huntress.zip|assets/studio/spear，荊毒弩使、星矢射手，Attack3，重組箭袋與遠程投射物|
|LuizMelo [Medieval Warrior Pack](https://luizmelo.itch.io/medieval-warrior-pack)|medieval-warrior-pack.zip|assets/studio/war，磐石壁壘、荒原斬者，Attack2，加入盾飾與飄帶|
|LuizMelo [Evil Wizard 2](https://luizmelo.itch.io/evil-wizard-2)|evil-wizard-2.zip|assets/studio/shadow，霜刻賢者、旅燈牧者，調色、冰晶及燈具|

月潮劍客、熔甲護衛、巡夜斥候、泉靈醫者、雷紋行者、幽影召魂者、餘暉祈者沿用上列 0.4 的 Hero Knight、Fantasy Warrior、Huntress 2、Evil Wizard 及 Wizard Pack 骨架畫格。影僕沿用翼魔逐格動作。新增裝備與輪廓由 tools/atlas.mjs 用一般繪圖程式組合，沒有新增第三方生成服務。動作母版重用，並非每位英雄都獨立重新繪製。tools/effects.mjs 為 15 名新英雄繪製八幀技能效果。介面分類符記由 src/main.ts 繪製，音效由 src/sound.ts 合成。沿用已核對的 UI、動物及 Ansimuz 素材與原限制。正式 PNG 版本見 assets/PUBLISHED.sha256。

## 0.5.2 · 低語森林戰鬥

沿用上表 [Luis Zuno（Ansimuz）Legacy Collection](https://ansimuz.itch.io/gothicvania-patreon-collection) 17896595 免費包，原檔雜湊見 assets/SOURCES.sha256，2026-12-31 再次核對相同封包。[CC0 授權](assets/studio/Ansimuz-license.pdf) 允許改作、商用與散布。以下檔案皆在該包 Legacy Collection/Assets 下，非生成式圖片。

- TinyRPG/Environments/Top-Down-Forest/PNG/top-down-forest-tileset.png 存為 meadow.png。擷取松樹、植被及石塊，搭配原林道與程式繪製的草地明暗，組成 causeway.png。
- Explosions and Magic/Grotto-escape-2-FX/spritesheets 下 slash-horizontal、slash-upward、electro-shock、energy-smack、fire-ball 五張 PNG 保留原名。Warped shooting fx/hits/Hits-2/spritesheet.png 存為 spark.png。以最近鄰取樣、重新調色，與保留的 Ground Explosion、EnemyDeath 及英雄技能符記組成 impacts.png 和 bolts.png。
- 戰士沿用 LuizMelo 來源，野獸沿用 mmorwynn 授權的遊戲內圖集。調整亮度、調色階、盾牌和待機圖集，不公開動物原始包。Slotbound 僅供檢視構圖和動畫節奏，沒有使用其圖片、音樂或程式。

## 0.5.3 候選 · 月下淺灘（2027-01-01，台灣）

來源為前述已核對、允許公開散布的人工作品。沒有新增費用與生成式圖像。原始封包見 assets/SOURCES.sha256，發布版見 assets/PUBLISHED.sha256。

- [Luis Zuno／Ansimuz 的 Legacy Collection](https://ansimuz.itch.io/gothicvania-patreon-collection) 17896595，[CC0](assets/studio/Ansimuz-license.pdf)。Gothicvania/Environments 下 HauntedForest/Layers/middle、Props/tree 分別為 grove、elm，mist-forest-background/layers/mist-forest-background-rocks 為 bank，Mountain Dusk/version A/Layers/trees 為 pines。與已有 ridge 分層合成，按岸線取樣反射。Explosions and Magic 下 Water splash/spritesheet 為 splash，Grotto-escape-2-FX/spritesheets 下 energy-shield、slash-circular 為 guard、crescent。逐格取樣、調色及組合。來源保留於 assets/studio。
- LuizMelo 逐項網址與授權同上表。Fantasy Warrior 的 Attack2、Attack3 對應 blade/skill、blade/finisher。Hero Knight、Wizard Pack、Evil Wizard 2、Huntress 的 Attack2 依序對應 warden、dawn、shadow、spear 的 skill。Medieval Warrior Pack 的 Attack1 對應 war/skill。技能圖集與一般動作沿用同一腳底基準，調色後裁出可見區域、合併倒影。
- 其餘動作及裝備沿用正式資產和工程繪製配件，部分角色共享出手母版，依投射、命中與支援焦點區分技能。野獸原檔不加入儲存庫。音效為自行編寫的 Web Audio 合成，沒有引用參考遊戲的音樂、音效、圖片或影片。

## 0.5.4 召喚守護靈

[Luis Zuno／Ansimuz 作品 Legacy Collection](https://ansimuz.itch.io/gothicvania-patreon-collection)，封包 17896595，[CC0](assets/studio/Ansimuz-license.pdf)。Gothicvania/Characters/Ghost-Files/Spritesheets/ghost-{Appear,Idle,Chase,Shriek,Vanish}.png 共五張，原檔存於 assets/studio。tools/effects.mjs 裁切透明邊緣，保留作者動畫，調整輪廓與色彩，打包在 public/art/impacts.png 第 32 至 36 列（從 0 起算）。用於幽影召魂者的影僕。無強制署名，保留作者及來源供查核。

## 0.5.6 逐格出手修訂

沿用上列 LuizMelo 等已核對作者及原始授權，不增加外部素材或生成圖像。tools/atlas.mjs 按原圖顏色及相連區域分離刀光、保留武器高光，重排起手、接觸與回復幀。輸出 company、guild、skills，再打包為 troupe。原始檔未覆寫，發布雜湊記於 assets/PUBLISHED.sha256。

## 0.5.8 · 行進場景

沿用 0.5.3 登記的 [Luis Zuno（Ansimuz）Legacy Collection](https://ansimuz.itch.io/gothicvania-patreon-collection) 17896595，[CC0](assets/studio/Ansimuz-license.pdf)。tools/fen.mjs 取用 ridge、pines、elm、grove，分別繪製遠山及倒影、中景林線、近景葉片及水紋，整合為 public/art/journey.png。保留舊版佈陣畫面用圖。沒有新增外部素材或生成圖片。

### 2027-01-01 · G02 0.6.1

起始旅伴與轉職比較重用原 party.png、skills.png、causeway.png，沿用上述角色、技能與林道來源及各自條款。未新增或更動圖集、外部授權、費用或生成式圖片。卡片背景遮罩、分系光色、里程碑及選中狀態由本專案 CSS 繪製。

### 2027-01-01 · G02 0.6.2

原 GPE Dark Fantasy UI Starter Kit Free（GrimPixel Empire／Cnpaym，來源網址及 CC0 授權見「介面、音效與執行環境」）的 Border_64x64_2、Selected_Slot、Buttons_1，沿用 tools/ornaments.mjs 既有處理的 frame.png、select.png、gold.png，分別用於候選與設定角框、選取角框、主要決策。沿用既有 icons、summit、trail、causeway、party、skills、troupe、impacts、journey 及原有授權，圖集內容未更動。

新增的花色徽記、齒輪像素路徑、射程、拖曳警示、旅程進度、暴擊粒子、戰報底條均由本專案 SVG、CSS 或 Canvas 直接繪製。src/sound.ts 延用 Web Audio 振盪器、濾波噪音與包絡，原創撥弦配樂以四組根音和分解和弦即時合成，不載入外部錄音或樂譜。沒有新增付費素材、外部音樂、生成式圖片或其他遊戲的介面資產。

### G02 0.6.4
src/main.ts 的 12×12 金幣為本專案原創 SVG 像素路徑，src/expedition.css 使用原有 trail.png、選中角框與按鈕。src/sound.ts 的調整下注短音沿用本專案 Web Audio 合成。無新增外部素材、生成圖片、付費服務或授權義務。

## G02 0.6.5
沿用上述 LuizMelo 角色、GPE 選取框及既有像素圖示。品質邊框、底色、排版及文字分隔由 src/expedition.css 繪製。本次沒有新增圖片、素材授權、生成圖或支出。

## G02 0.6.6 · 2027-01-02 台灣 · Dark Ages UI

作者 Hypnobius，[Dark Ages UI - Pixel Art Asset Pack](https://hypnobius.itch.io/dark-ages-ui)，免費檔 DarkAgesUi_v1.0.zip，itch.io 上傳 17979126。作者頁標示「No generative AI was used」。已讀包內 LICENSE.txt、README.txt 以及作者關於公開專案檔與 CC 授權的回覆。
- 專用授權允許個人、商用、免費或收費遊戲使用及修改，署名自願。LICENSE.txt 結尾明確允許使用此素材的遊戲依自身授權發行。禁止轉售或再散布原包或改包、放入其他下載素材包、NFT、區塊鏈遊戲、AI 訓練。作者不允許把素材檔隨公開專案分享。遊戲授權不涵蓋獨立圖塊，不得轉授為 CC 或 MIT。
- 原 ZIP SHA-256 為 `a66df9c2af0e8867f55a12955a94aa790aef26c5ab85c8c61d8b8c6960bea360`。原 384×352 圖集 SHA-256 為 `dfa3c1127feb17e7625c3a5826bf12ec75f9525c5da0d0ba7c22997b70435850`。原 ZIP、原 PNG、獨立圖塊均不提交。公開工作分支提供程式、雜湊、文件，不附素材。Pages 僅發布可執行遊戲，使用的少量圖塊已依夕景調色，編入成品樣式，無獨立下載檔。公開遊戲的瀏覽器資源仍可被檢視。
- tools/dark-ages.mjs 依圖集座標取用雕花窗、羊皮紙、內嵌框、深色與藍色按鈕、扣飾、小框與選中框、分隔線、花飾、量表。src/court.css 使用九宮格與三段伸縮。assets/DARK-AGES.sha256 固定本機衍生樣式及 11 組 PNG 雜湊。public/THIRD_PARTY.txt 保留作者和授權提示。其餘角色、圖示、背景、音訊來源維持先前紀錄。
- 啟動或建置時優先讀 DARK_AGES_PNG 指向的原版圖集，或使用家目錄 .local/share/fatecards/32x32-Tilesheet.png。無原圖時重用通過雜湊檢查的忽略檔 src/dark-ages.local.css，否則以 Python 3 的 tools/fetch-dark-ages.py 直接從作者免費頁讀取指定版本至記憶體。若來源或版本改變即停止，勿強制納入忽略檔、散布 ZIP 或改用仿製圖。

## G02 0.6.7 · 2027-01-02 台灣 · 奇幻命牌與召喚

來源為使用者核准的 Fatecards-Approved-Preview.html（aadb447a3a062b3e88ab56b273cc4b190ce88829）。依隨附授權紀錄使用以下遊戲整合圖集，保留原作者權利。禁止將整合內容抽出作獨立素材散布。
- Kelano Studio, [MYTHS – 10 64×64 mythic pixelart character](https://kelano-studio.itch.io/myths-10-64x64-mythic-pixelart-character), CC BY 4.0, 作者標示非生成 AI；取神話角色、裁切、原生像素比例整合到新牌面。
- Kelano Studio, [15 64×64 unique characters](https://kelano-studio.itch.io/15-64x64-unique-characters), 作者允許免費個人/商業遊戲，禁止原素材（含修改）獨立再散布；使用六種像素角色，裁切、加背襯及框線作遊戲卡面，非素材包。
- KereneL, [FREE Pixel Art Playing Cards](https://kerenel.itch.io/pixelart-cards), CC0，取四種原始花色圖形。
- A small, smart potato, [Pixel Magic Circles](https://a-small-smart-potato.itch.io/pixel-magic-circles), 手繪 Aseprite；使用逐格形成/循環/消散與火花，授權個人及商業遊戲、允許修改、不單獨轉散布。
- Foozle / lordfitoi, [Pixel Magic Effects](https://foozlecc.itch.io/pixel-magic-sprite-effects), CC0；Portal 逐幀打包入圖集。
- ChrisPpop, [Skull Enemy](https://chrisppop.itch.io/skeleton-head), CC0；使用 32x32 Idle sprite sheet。
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · CC0 https://creativecommons.org/publicdomain/zero/1.0/
52 張牌面、紋章背與六組特效沿用原 PNG 位元組。改為原生像素裁切，動態染色、縮放及合成，英雄改用本作 party 圖集。沿用預覽 Web Audio 短音與演出邏輯。未使用舊版 Caz Wolf 牌面、預覽角色、AI 圖片或音樂。

## G03 五境遠征 · 2027-01-02
- [Luis Zuno / Ansimuz，Legacy Collection](https://ansimuz.itch.io/gothicvania-patreon-collection) 免費包 17896595。沿用上文核實的無生成式 AI 聲明及 [CC0 原授權](assets/studio/Ansimuz-license.pdf)。Gothicvania 的 Old Dark Castle、Rocky Pass、Lava Background、Living Tissue 供四個戰場。角色使用 Ghost、WereWolf、Fire Skull、Hell Hound、Crow、Nightmare、Enemy Ghost、Ogre、Mutant Toad、Meerman、Hell Beast、Flying Eye Demon、Terrible Knight、Grotto Dragon、Demon 與 Death。
- LuizMelo 的 [Monsters Creatures Fantasy](https://luizmelo.itch.io/monsters-creatures-fantasy)、[Monsters Creatures Fantasy 2](https://luizmelo.itch.io/monsters-creatures-fantasy-2) 及 [EVil Wizard 2](https://luizmelo.itch.io/evil-wizard-2) 分別提供 Skeleton、Mushroom、Flying Eye，Rat、Slime、Mimic，以及獄火術士。作者頁標示 No generative AI was used 及 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。免付費，允許商用、修改與散布。
- 原始輸入完整相對路徑與 SHA-256 在 assets/REALMS.sha256。tools/realms.mjs 裁去透明留白，依比例對齊腳底、抽取動作影格、調整方向、合成分層地面及色調。輸出 public/art/adversaries.png、land1～4.png、view1～4.png。relics.png 為專案自訂像素圖樣，地磚、日蝕、光點和氣候使用程式繪製，音效由 src/sound.ts 即時合成。無新增授權費。部署包附 THIRD_PARTY.txt。

## v0.8.0 永痕（2027-01-02）
- 本專案原創，src/eternal-ui.ts 的 glyph 以程式逐格定義 15 個像素符號與碎片，SVG 連線及 src/eternal.css 的光暈與登場動效。沿用專案授權範圍，未引入外部圖示、字型、生成圖或新增第三方條款。
- 星圖沿用既有 art/view2.png，加上 CSS 暗色漸層。牌面、角色、按鈕及音效沿用既有資產與上列署名。無新增費用。

## 2027-01-02 · 永痕 V2
- src/eternal-ui.ts 新增 15 個以座標逐筆定義的原創像素符號與下半部連線，沿用現有星圖底圖、按鈕與色票。src/stage.ts 復用原本逐格走路圖及人物頭像，以程序繪製撤離、代受及補位光效。src/sound.ts 新增 Web Audio 撤退及補位音效，代受沿用護盾音效。
- 新程式沿用本專案權利範圍。既有圖集、原作者及授權見上方各條目，不另授權原圖。未新增外部資產、AI 圖片、生成服務或成本。

## 2027-01-02 · 永痕 V3
- src/eternal-ui.ts 以 16 格座標繪製 18 枚地圖符號及接線。src/roads.ts 以 24 格路徑繪製小販與旅商服色，src/stage.ts 程序繪製王影冠、毒霧與入場粒子。src/sound.ts 為本版新增 Web Audio 音效。這些程式沿用本專案權利範圍。
- 金牙使用既有 adversaries 圖集第 13 列偽金匣，王影重用同站首領列，商店與技能選擇重用既有 view2、紋章及視窗。原始人繪圖集、來源與授權見前文與 assets/REALMS.sha256、assets/PUBLISHED.sha256。沒有引入新外部圖檔、AI 圖像或付費素材。

## v0.11.0 五系二轉（2027-01-02）

- public/art/forms 的 100～129 各包含戰鬥、待機與縮圖三份 PNG，另有 lineup.png。原始動作取自本版 public/art/troupe.png 的 10～24 列，素材為上表 LuizMelo 的 CC0 1.0 系列，作品網址、上傳編號或檔名、非生成聲明和授權見「角色與場景」及「0.5 新增來源」。每個二轉與來源母職的對照見 src/core/mastery.ts。亡靈法師沿用枯骨弩手的逐格動作，來源為 Monsters Creatures Fantasy 與 Huntress 2。
- tools/master-art.mjs 以像素座標逐款定義裝甲、武器、背飾、法器與披掛，按每幀身體位置合成、製作倒影。src/master-fx.ts 依實戰事件程式繪製光弧、毒液、冰晶、雷光、盾、復生等效果。原創程式及圖形隨專案提供，不增加第三方條款。未使用生成式圖片、付費素材或外部服務。發布雜湊列入 assets/PUBLISHED.sha256。

## v0.12.0｜2027-01-03
src/pixel.ts 以 16×16 整數 SVG 路徑定義專案內的職業、技能、裝備、資源和設定符號，色板及階級標記由程式組合。src/pixel.css 定義像素切角和面板。此批為專案原創介面程式，未引入外部圖檔、生成圖片、字型或新授權。底層 Dark Ages 面板、角色、牌圖、旅程背景及特效沿用上列來源及各自授權。改牌和秘店重用既有 160×240 牌圖裁切。
