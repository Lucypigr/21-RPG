# 開發日誌

## 2026-12-30（台灣）· 第一幕候選版 0.1

Lucypigr/21-RPG，自 574b060 的 README 起步，分支 feat/fatecards-act1。使用者提供的 Fatecards-GDD-V1.0.md 原樣存為 GDD.md。已核對 Notion 共同架構及優先採用技術索引，採 Phaser 3 Canvas、原生 DOM、固定步進和獨立亂數流。Vite 使用相對路徑，沒有外部 API、追蹤或伺服器依賴。

從首頁選角，利用 52 張持久牌庫召喚，搭配六格編隊、候補、裝備和命魂承襲，經兩場普通戰、精英、營火及幽冕鹿王後結算。戰鬥只允許觀看、暫停、變速及靜音。首次登場 5 位英雄、6 種隨機特性、3 件裝備、5 種敵人。取用本機存檔，重開時選定新英雄才取代前一局。

規則在 src/core，畫面在 src/main.ts、src/style.css、src/stage.ts，音效在 src/sound.ts。第一輪實測後修正 WebKit 花色、英雄擁擠和首領強度。驗收結果見 ACCEPTANCE.md。保留 iPhone 實機、動作精修與後續章節。尚未公開推送、部署或寫入 Notion，這一段可供專案日誌同步。

## 2026-12-31（台灣）· 第一幕正式部署

使用者授權推送及 GitHub Pages 上線。程式 [e1bc052](https://github.com/Lucypigr/21-RPG/commit/e1bc05285dd2f87fed5df2735759d7bfe23fc772) 已推送至 feat/fatecards-act1，靜態產物在 gh-pages 根目錄 d1d4c88。GitHub 自動啟用 Pages，[部署成功](https://github.com/Lucypigr/21-RPG/actions/runs/52795263101)。[試玩網址](https://lucypigr.github.io/21-RPG/) 16 個公開檔案與部署版本逐一比對一致。WebKit 390×844 觸控實測首頁、選燼刃、進入林間小徑及暫停成功。iPhone 實機待試玩。main 保持 574b060。未指定 Notion 專案日誌頁。

## 2026-12-31（台灣）· 0.2 第一幕像素修訂

低語森林從首頁至戰報套用共用 UI，角色換為十列圖集，加入職業動作、分排戰場、施法與命中序列、隊伍血條和新音效。保留 v1 存檔及所有權威模擬。技術決策、資產與驗收分別見 docs/ART.md、ASSET_CREDITS.md、docs/ACCEPTANCE.md。使用者指定延續 gh-pages 發布流程，保留 main。Notion 未指定專案頁，本段為可回填日誌。

### 0.2 發布核對（2026-12-31 台灣）

[程式 46cb0d8](https://github.com/Lucypigr/21-RPG/commit/46cb0d8a24a399266489f20e1d0ef7b481eded2e) 已推送至 feat/fatecards-act1。[gh-pages cd6d179](https://github.com/Lucypigr/21-RPG/commit/cd6d1797c78e4a4661ccd7979e402de9c185fcfe) 的 [Pages 工作](https://github.com/Lucypigr/21-RPG/actions/runs/52802295805) 成功，託管工作中 Node 20 版本警告未阻擋部署。main 保持 574b060。[正式站](https://lucypigr.github.io/21-RPG/) 26 個檔案與建置逐位元組相符，version.txt 對應 46cb0d8。WebKit 390×844 觸控從正式首頁選燼刃、進首戰及暫停成功。完整通關與效能測試使用本機建置，詳見 docs/ACCEPTANCE.md。iPhone 實機尚未驗證。此文件提交不改變部署內容。

## 2026-12-31（台灣）· 0.3 第一幕第二次視覺修訂

沿用 Phaser 3.90 與既有角色及場景。召喚決策改用點數環、扇形牌和分欄機率，編隊以選中英雄和裝備狀態為主，取消重複金框。戰場依實際人數分鏡，重整血量與控制區、接地、蓄力、命中、音效和投射物。規則與存檔不變，沒有新增支出。詳見 docs/ART.md、ASSET_CREDITS.md、docs/ACCEPTANCE.md 及 HANDOFF.md。未指定 Notion 專案日誌頁，此節可回填。

### 0.3 發布核對（2026-12-31 台灣）

[程式 3ef0351](https://github.com/Lucypigr/21-RPG/commit/3ef035170457389de65e979d10b71fa68bd2b690) 已推送至 feat/fatecards-act1，[發布 25c4917](https://github.com/Lucypigr/21-RPG/commit/25c4917e18d613737d1971c1116bc4ab49f7cb36) 位於 gh-pages。[GitHub Pages](https://github.com/Lucypigr/21-RPG/actions/runs/52867565111) 建置及部署成功，託管環境 actions/upload-artifact@v4 使用 Node 24 的相容警告未阻擋部署。main 仍為 574b060。[正式站](https://lucypigr.github.io/21-RPG/) 29 個公開檔案（含舊快取相依資源）逐位元組核對一致，version.txt 指向 3ef0351。WebKit 390×844 使用正式網址選燼刃、進入林間小徑和暫停成功，見英雄 155/155 及夜狼 100%。其餘完整流程驗收在本機建置執行，iPhone 真機待實測。

## 2026-12-31（台灣）· 0.4 第一幕人工作畫與動畫

用 LuizMelo、Ansimuz、mmorwynn／Quaternius 及既有合法 UI 素材重整首頁、探索、召喚、編隊、裝備、承襲、戰場與戰報。英雄及敵人共用腳底基準與五組逐格動作。保留原自動戰鬥與存檔。移除舊生成圖及其匯入腳本，在 AGENTS.md 和 docs/ART.md 固定後續禁用規範。素材授權、動物渲染與受擊動作限制見 ASSET_CREDITS.md。支出 NT$0。驗收方法與測試時序問題見 docs/ACCEPTANCE.md。未指定 Notion 專案日誌頁，本節供回填。

### 0.4 發布核對（2026-12-31 台灣）

[程式 b619d57](https://github.com/Lucypigr/21-RPG/commit/b619d5781caccc0d7f9aef2d064ed5825544ed81) 已推送至 feat/fatecards-act1。[gh-pages 9ad2d1c](https://github.com/Lucypigr/21-RPG/commit/9ad2d1c1f9469485eb698d606938bbd0b6eec93c) 的 [Pages 工作](https://github.com/Lucypigr/21-RPG/actions/runs/52955617747) 成功，[正式站](https://lucypigr.github.io/21-RPG/) 26 個公開檔案核對一致，20 個已移除路徑均回 404。main 仍為 574b060。WebKit 390×844 觸控開新局、燼刃、編隊、返回、首戰及暫停通過。首次驗證把 Phaser 的三個 blob URL 當作外部圖，補上解碼前 SHA-256 比對確認為 bolts、company 和 impacts。此次只更新檢查工具、交接與日誌。完整通關與重試使用本機正式建置，WebKit 首領效能有波動，iPhone 實機待測。Notion 未找到對應日誌，未寫入。

## 2026-12-31（台灣）· 0.5 Goal 2 英雄養成與構築

第一幕新增至五個職業、20 名英雄、41 種個體特性及 24 件裝備。編隊可查看圖鑑、比較裝備、鎖定與標記最愛。批次承襲預覽經驗與裝備，保留主契並有條件傳承一次次契。等級 3／5／8 二選一，營火升級至八人，加入可選的鹿王親衛戰與不重發獎勵的重播。召喚仍為持久牌庫、21 同品質三選一、失敗保底與限次混沌。新增非生成式動作母版、裝備剪影、技能效果、養成演出和音效。保留原存檔與 20 Hz 確定性戰鬥，沒有新增費用。

首輪 1,080 局顯示短流程難以到 520 XP，普通鹿王對多數測試隊伍過易。保留原入口，加入每幕限一次的魂爐與可選六敵親衛戰，第二輪另跑 1,080 局。支援 180 勝、平均 179、魔法 160、高品質優先 155、普通 96、單核心 14。不同組的購物和選角各異，仍有策略落差。詳見 docs/ACCEPTANCE.md 的經驗、資源和死因。GitHub 更新規格、素材清單與交接。Notion 技術庫第 11 章已查閱，保留既有逐格圖集與 Phaser 渲染方案。未定位到相符專案日誌，本節可貼入 Notion，未修改共用技術庫。

### 0.5 發布核對（2026-12-31 台灣）

[程式 d48c754](https://github.com/Lucypigr/21-RPG/commit/d48c754bb5d7d2fa2c2828af8f6850ccc07ea4ce) 推送至 feat/fatecards-act1。[gh-pages a681a1a](https://github.com/Lucypigr/21-RPG/commit/a681a1a926f85963d1a9d3a317549bba6410b17d) 的 [Pages 工作](https://github.com/Lucypigr/21-RPG/actions/runs/52967859919) 成功。[正式站](https://lucypigr.github.io/21-RPG/) 42 個公開檔案逐位元組一致，version.txt 對應 d48c754。WebKit 390×844 在正式站選燼刃、查看圖鑑、進入首戰並暫停，另載入本機正常流程取得的八人存檔，開啟六敵親衛戰，核對動態圖集，操作通過。main 仍為 574b060。完整通關和測量使用同版的本機建置。WebKit 八對三 34.3 FPS／p95 34ms，八對六 31.2 FPS／p95 41ms。未驗證 iPhone 真機。已檢視 WebKit 流程及 1× 親衛戰錄影的連續取樣。文件回填不改部署版本。

### 2026-12-31 · G02 介面修訂 0.5.1

在第一幕同一戰場下方操作命牌，顯示點數、真實爆牌率、品質預覽與同品質三選一。成功後英雄入場或進入候補；編隊養成、裝備、承襲和補給由浮層操作。取消固定排位，新增拖曳、點選、換位、候補替換、越界與碰撞拒絕、陣型記憶及自動排列。舊版容量、名單、持久牌庫、裝備及養成沿用。戰鬥由實際起點接敵，鄰近效果、治療、護衛、局部避讓及畫面投影跟隨座標。使用已審核像素圖集，無新增素材或費用。同步更新 GDD、AGENTS、ART 和 HANDOFF。實測詳見 docs/ACCEPTANCE.md。

[程式 ca82155](https://github.com/Lucypigr/21-RPG/commit/ca82155c07335ab6faf73353fc0f600c97c5b56a) 已推送至 feat/fatecards-act1，[部署 1252e67](https://github.com/Lucypigr/21-RPG/commit/1252e675af89984d90b6cc0911b7ec3500f0f593) 的 [Pages 工作](https://github.com/Lucypigr/21-RPG/actions/runs/52976207378) 成功。https://lucypigr.github.io/21-RPG/ 的 42 個檔案逐一比對相符。正式站 WebKit 390×844 可檢視 20 人圖鑑、新局首戰及暫停，使用舊八人檔可啟動六名敵人的親衛戰，動態圖集已核對。main 仍為 574b060。最終回歸 42 項通過。WebKit 滿編短測較前版慢，iPhone 真機尚未驗證。未定位到獨立 Notion 專案日誌，本段及上段可直接貼入。

### 2026-12-31 · G02 戰鬥美術 0.5.2

- 低語森林改為草地空地，放大單挑與鹿王，縮小盾牌、血條與密集特效。戰前敵我都會待機。走位按實際位移播放，出手依蓄力，持續傷害不再誤觸攻擊。保留自由佈陣、命牌、完整自動戰鬥與舊檔。
- 依 ASSET_CREDITS.md 使用免費手繪像素素材與既有程式繪圖，沒有使用生成式圖片。先驗證一場 8 對 6，再重製全體。新舊戰報相同。型別、建置、42 項測試、動態圖集、觸控、旋轉與第一幕通關都通過。實戰錄影與限制見 docs/ACCEPTANCE.md。iPhone 硬體及指定 YouTube 影片未驗證。
- [feat/fatecards-act1 程式 3982d19](https://github.com/Lucypigr/21-RPG/commit/3982d19) 與 [gh-pages 113607a](https://github.com/Lucypigr/21-RPG/commit/113607a) 已推送。[Pages 52984510237](https://github.com/Lucypigr/21-RPG/actions/runs/52984510237) 成功。[正式站](https://lucypigr.github.io/21-RPG/) 42 個檔案逐位元組相符，WebKit 390×844 新局單挑和八對六開場、暫停、載入圖集檢查通過。main 仍為 574b060。未找到對應 Notion 專案頁，未同步。

### 2027-01-01 · G02 戰鬥試玩 0.5.3

- 《命牌：無盡征途》低語森林改為月下淺灘，單挑拉近、滿編分散，近戰迎擊、施術預警、投射、受擊與水面倒影依實際戰鬥更新。保留原有招募、養成、命契、承襲、自由佈陣和自動戰鬥。八人舊檔可從首領前營火開啟親衛挑戰。
- 由 0.5.2 程式 3982d19 接續，工作分支 feat/fatecards-act1。src/stage.ts 改用 Canvas 2D，取代原本僅戰場使用的 Phaser。src/sound.ts 增加攻防音效。tools/atlas.mjs、fen.mjs、bounds.mjs 重整 25 組角色和技能圖集。素材來源及使用方式見 ASSET_CREDITS.md。未用生成式圖像，無新增費用。
- 型別、建置、5 套共 42 項測試及 1,200 格像素與定位核對通過。單人和八對六錄影的結算數值均與前版一致。多人命中密集處仍有數字交錯，部分角色共用母版，iPhone 實機及玩家主觀驗收待確認。指定 YouTube 連結回應 403，對照採 Steam 官方影片。尚未找到對應 Notion 專案頁。
- 第一幕通關並重開新局、Chromium 和 WebKit 觸控模擬通過。先前 WebKit 曾在開啟新冒險時逾時一次，未重現。390×844 八對六 Chromium 59.8 FPS，WebKit 6.7 FPS，另單獨跑 8 秒為 17.5 FPS，舊版 5 秒 20.4 FPS。滿編流暢度未通過驗收。細節見 docs/ACCEPTANCE.md。
- [程式 9b2b7c3](https://github.com/Lucypigr/21-RPG/commit/9b2b7c3) 和 [gh-pages 665185a](https://github.com/Lucypigr/21-RPG/commit/665185a) 已推送，main 為 574b060。[Pages 52998381231](https://github.com/Lucypigr/21-RPG/actions/runs/52998381231) 成功。[試玩入口](https://lucypigr.github.io/21-RPG/) 的 44 個檔案、實際圖集、單人和滿編開場都已核對。下一步待使用者檢視錄影、iPhone 操作及主觀美術回饋，維持 G02。

### 2027-01-01 · G02 影僕試玩 0.5.4

- 幽影召魂者的守護靈改用獨立的 Ansimuz Ghost 逐格動畫。由 src/core/battle.ts 標記追擊來源，src/stage.ts 依實際目標與命中時間演出。維持護盾、傷害、職業、佈陣、存檔及自動戰鬥。零新增費用，未使用生成式圖像。
- 建置、型別檢查、43 項測試及圖集核對通過。tools/spirit-test.ts 核對測試副本第 6 至 9 秒的四次命中與畫面。另見 docs/ACCEPTANCE.md。戰鬥狀態列縮小重繪範圍，未能證實解決 WebKit 長幀。iPhone 實機、主觀品質仍待驗收，其他角色仍有共用姿勢。未找到 Notion 專案日誌入口。
- [程式 7254000](https://github.com/Lucypigr/21-RPG/commit/7254000) 在 feat/fatecards-act1，[部署 5e9c326](https://github.com/Lucypigr/21-RPG/commit/5e9c326) 在 gh-pages，main 未變。[Pages 53000971704](https://github.com/Lucypigr/21-RPG/actions/runs/53000971704) 成功，核對[試玩站](https://lucypigr.github.io/21-RPG/) 的 44 個檔案、WebKit 單人和滿編戰鬥。第一幕通關後成功重開。390×844 五秒滿編短測 Chromium 59.4 FPS、WebKit 20.0 FPS。雲端 Chromium 連公開站時憑證驗證失敗，尚未查明原因。
- 正式站另以 WebKit 在隔離測試副本確認影僕 6、7、8、9 秒四次命中姿勢均對應判定。

### 2027-01-01 · G02 手機戰鬥試玩 0.5.5

- 新增[單挑](https://lucypigr.github.io/21-RPG/?trial=solo)與[八對六](https://lucypigr.github.io/21-RPG/?trial=eight)試玩。保留自動戰鬥、自由佈陣、暫停和變速。試玩資料及音效偏好僅暫存在記憶體，回到首頁可繼續原存檔。八人使用含幽影召魂者的測試副本。戰中顯示平均 FPS，結算列出 P95，不回傳裝置資料。
- src/main.ts、trial.ts、stage.ts、sound.ts 與 style.css 整合試玩。未改戰鬥判定或素材。型別、建置、43 項測試、圖集核對通過。詳見 docs/ACCEPTANCE.md。主觀美術與 iPhone 實機驗收待確認。Notion 專案頁未定位。
- [程式 422fbd9](https://github.com/Lucypigr/21-RPG/commit/422fbd9) 推送至 feat/fatecards-act1，[gh-pages 0212c4a](https://github.com/Lucypigr/21-RPG/commit/0212c4a)，main 仍是 574b060。[Pages 53002425712](https://github.com/Lucypigr/21-RPG/actions/runs/53002425712) 成功。44 個檔案及載入圖集核對完成。正常入口第一幕通關與重開成功。公開站 WebKit 首輪八人暫停恢復後測試頁關閉，重跑通過，原因仍待確認。重跑八人平均 13.1 FPS、P95 145 ms，非 iPhone 實測。試玩後可繼續原存檔。

### 2027-01-01 · G02 斬擊可讀性 0.5.6

- 守衛、劍士與赤角屠夫等出手改為命中時展開刀光。保留亮邊，減少遮住前後排的實色區域。延用已登記授權的人工作品，沒有新增費用、AI 圖像或玩法更動。
- tools/atlas.mjs 重製圖集，tools/sweep-frames.mjs 可重現前後畫格。建置、型別、43 項測試、1,200 格圖集及 9 名角色的出手時機檢查通過。仍有角色共用動作、群攻交錯與 WebKit 長幀。iPhone 及使用者主觀驗收待確認。未定位 Notion 專案日誌頁。
- [程式 c789a00](https://github.com/Lucypigr/21-RPG/commit/c789a00) 已推送 feat/fatecards-act1。[gh-pages edd7d42](https://github.com/Lucypigr/21-RPG/commit/edd7d42) [部署成功](https://github.com/Lucypigr/21-RPG/actions/runs/53004159773)，44 個線上檔案比對一致。[八對六試玩](https://lucypigr.github.io/21-RPG/?trial=eight) 與單人流程通過，回首頁可繼續原存檔。正式站 Linux WebKit 390×844 單人 16.1 FPS、八對六 14.2 FPS，P95 分別為 176、131 ms。仍待 iPhone 實測與美術驗收。

### 2027-01-01 · G02 小隊行進 0.5.7

- 依玩家回饋取消人數縮放與單挑站位鎖定。1～3 名英雄沿原陣形朝怪物走近，再由原有 AI 接手。首領保留原體型。調整特效比例，單挑受傷後可見血條。
- src/stage.ts 僅調整演出，保留 20 Hz 戰鬥、存檔和既有授權素材。tools/march.mjs 驗證實際繪圖比例、八格步行、前進方向、暫停及倍速切換。iPhone 實機與美術感受仍待玩家確認。
- [程式 a5aa0fd](https://github.com/Lucypigr/21-RPG/commit/a5aa0fd) 已推送 feat/fatecards-act1，gh-pages 2d49018 [部署成功](https://github.com/Lucypigr/21-RPG/actions/runs/53015416693)。[單人試玩](https://lucypigr.github.io/21-RPG/?trial=solo) 已用 WebKit 核對。線上 44 個檔案一致，43 項測試與第一幕流程通過。雲端 Chromium 驗證正式網址時發生憑證錯誤，改用 WebKit 通過。WebKit 滿編仍掉幀，未驗證 iPhone。

### 2027-01-01 · G02 全隊冒險 0.5.8

- 1～8 人沿佈陣向前走，遠山、林線和近景分層捲動。敵人自前方入鏡，畫面停住後進入自動戰鬥。勝利後存活者再前進，然後顯示原戰報。失敗仍進入原結算。
- src/stage.ts、tools/fen.mjs、journey.png、tools/march.mjs 和 tools/site-check.mjs。沿用人工作品，未變更核心、存檔、掉落或下一場入口。暫停及倍速涵蓋行進。「減少動態效果」會略過兩段行進。
- [程式 1c16b2f](https://github.com/Lucypigr/21-RPG/commit/1c16b2f) 推送 feat/fatecards-act1，gh-pages e9f8f5c [發布成功](https://github.com/Lucypigr/21-RPG/actions/runs/53085281690)。[八人試玩](https://lucypigr.github.io/21-RPG/?trial=eight) 已上線，45 檔一致，43 項測試及第一幕通關、重播、存檔隔離通過。WebKit 正式站首次在戰後擷取時頁面關閉，重跑單人及滿編皆通過。WebKit 長幀與 iPhone 實機體驗待確認。

### 2027-01-01 · G02 敵我同框 0.5.9

- 英雄與敵人顯示尺寸一律縮小 20%，第一幀即可看見雙方。開場由 3.9 秒減到 1.4 秒，勝利後由 2.45 秒減到 1.5 秒。保留全隊步行、分層背景和自動接戰。
- src/stage.ts 調整顯示投影，未更動戰鬥判定、佈陣資料、存檔或素材。tools/march.mjs 增加雙方人數和圖框範圍斷言。Canvas 轉換矩陣有浮點尾差，步態和影僕測試依單精度比較相同比例。
- [程式 f1894f9](https://github.com/Lucypigr/21-RPG/commit/f1894f9) 推送 feat/fatecards-act1，[Pages 1bae00a 部署成功](https://github.com/Lucypigr/21-RPG/actions/runs/53086421921)。45 檔相符，43 項測試通過。[正式站八人](https://lucypigr.github.io/21-RPG/?trial=eight) 及單人開場第一秒抽查 21 幀均同框。雲端 WebKit 320×568 獨立試玩平均單人 40.5、八人 32.7 FPS，仍有掉幀，未在 iPhone 實測。

### 2027-01-01 · G02 遠程先攻 0.6.0

- src/core/battle.ts 統一使用職業射程。弓手與法師優先選射程內目標，第一擊不再依名單順序延遲。沒有射程內目標先走近，保留嘲諷。已鎖定的飛彈可飛完，目標倒下時不改打射程外敵人。
- src/main.ts 在佈陣及「能力與命契」顯示距離。八人試玩把一名守衛換成青羽獵手，保留幽影召魂者，未改玩家隊伍或存檔格式。src/stage.ts 調整箭矢、法術、音效與動作同步。戰鬥時序改變可能影響舊版重播結果。
- [程式 c0b8f20](https://github.com/Lucypigr/21-RPG/commit/c0b8f20) 已推送 feat/fatecards-act1，[gh-pages 190f697 部署成功](https://github.com/Lucypigr/21-RPG/actions/runs/53088428627)。46 項測試通過，第一幕通關及重播存檔一致。[八人試玩](https://lucypigr.github.io/21-RPG/?trial=eight) 首次命中為遊俠 0.40、法師 0.60、前排守衛 1.45 秒。WebKit 正式站實測射程與投射物，仍有長幀，未驗證 iPhone。

### 2027-01-01 · G02 職業進階與新手體驗 0.6.1

Lucypigr/21-RPG · feat/fatecards-act1，接續 4cae4b5／公開版 c0b8f20。保留 20 位旅伴，初始劍士、法師、遊俠，首勝開放守衛、第二勝開放祭司。解鎖當站首次成功召喚優先提供缺少的新職業。保留 21 點三選一、牌堆、保底、碎片與四種品質。編隊養成可比較三路技能和取捨，Lv.3 轉職、Lv.5 技能強化、Lv.8 覺醒。轉職原地保留實例與投入，寫入舊版前備份至 fatecards-act1-v1-before-career。保留原授權圖集並調整初始卡、技能預覽和成長提示。NT$0，沒有新增生成式圖像。

主要變更在 src/core/career.ts、run.ts、battle.ts、src/main.ts 與 style.css。詳細重現方法與平衡表見 docs/ACCEPTANCE.md。7 套 64 項測試，1,080 局養成與 1,200 場同隊比較。八人 Chromium 390×844 從 58.3 至 58.5 FPS、P95 17 ms。Linux WebKit 320×568 從 34.4 至 36.9 FPS、P95 64 ms。單人 WebKit 有下降，待 iPhone 實測。後續依玩家回饋調整，保留 main，不進 G03。

[程式 49bcce5](https://github.com/Lucypigr/21-RPG/commit/49bcce5636647bb19a6fe9bee09efa6f75d0e5f3) 已推送工作分支。[Pages cd2c90a](https://github.com/Lucypigr/21-RPG/commit/cd2c90ae91745439a78ef2e70deae7bdc4eef6b0) 經 [Actions 53090853992](https://github.com/Lucypigr/21-RPG/actions/runs/53090853992) 發布成功。[公開試玩](https://lucypigr.github.io/21-RPG/) 45/45 檔案一致，WebKit 新局、舊檔轉職覺醒、重載與八對六戰鬥通過。

最終版追測八人 Chromium 58.1 FPS／P95 17 ms，WebKit 舊版 40.2／52 至新版 37.4／57。WebKit 一次中途關閉後重跑通過，原因未明。完整紀錄與限制見 docs/ACCEPTANCE.md。

### 2027-01-01 · G02 0.6.2 月下旅團

- 工作分支 feat/fatecards-act1。統一標題、選角、召喚、養成、佈陣、旅站及結算畫面。增加射程圈、危險與低血提示、暴擊粒子、戰報比例條和窄橫向指令區。保留既有角色、機率、成長、裝備、存檔與 20 Hz 戰鬥。
- 齒輪提供音量、音效、原創配樂、觸覺、震屏及減少動態。一般遊戲記住偏好。無震動 API 時顯示限制。試玩入口採隔離儲存。
- 驗收包含正常速度五站、十五路確認、八人戰、戰敗重開、重載、承襲競爭與 14 場連續測試。64 項測試通過。實機 Safari、觸覺、主觀美術及手感仍待玩家確認。額外支出 NT$0。

[程式 20759ad](https://github.com/Lucypigr/21-RPG/commit/20759ad4db1de5e123627a52c5d1e8a5bf82d742) 已推送，[Pages 4ef823c](https://github.com/Lucypigr/21-RPG/commit/4ef823c55cf44dabf3c9f2328d3012d883b38050) 經 [Actions 53106412273](https://github.com/Lucypigr/21-RPG/actions/runs/53106412273) 成功發布。[公開試玩](https://lucypigr.github.io/21-RPG/) 45/45 檔案一致。WebKit 320 八人 1× 45.5～52.4 FPS，4× 37.2～43.9 FPS，4× P95 47～73 毫秒。公開 WebKit 新局、舊檔與八對六戰鬥通過。設定恢復曾一次超過測試觀察窗，完整重跑和另五次恢復均通過，待實機複查。詳見 docs/ACCEPTANCE.md。

### 2027-01-01 · G02 0.6.3

移除裂隙石及爆牌轉混沌機制，同步清除補給、營火、抽牌與圖鑑提示。已買未使用的舊檔退回 2 金一次，既有英雄與命契不變。工作分支 feat/fatecards-act1。

程式 [660e660](https://github.com/Lucypigr/21-RPG/commit/660e660) 已發布至 gh-pages d41c048。[Actions 53154359929](https://github.com/Lucypigr/21-RPG/actions/runs/53154359929) 成功，[正式站](https://lucypigr.github.io/21-RPG/) 45/45 檔案一致。66 項測試通過，正式站 WebKit 舊檔退款、重載、25 點爆牌、圖鑑和八人戰通過。

### 2027-01-01 · G02 0.6.4 金幣命牌

- feat/fatecards-act1 延續 301cfb7。移除商店和券制。初始 20 金，每輪底注從 2 金逐手增加，實戰後重置。全押只選額度，確認才扣款。下注前可切換點數預覽品質與起始經驗。失去全部金幣仍能作戰。
- 第二戰和精英戰後依序解鎖第七、八格。精英戰送四次魂爐，鍛造與探索留在營火。保留既有英雄、特性、裝備、牌堆與進度。舊券折金並備份，未完手牌不再扣款。
- 74 項測試通過，另有 Chromium、WebKit 手機觸控模擬與五站正常速度錄影。詳見 docs/ACCEPTANCE.md。額外花費 NT$0，未使用生成圖。iPhone 真機及主觀手感待確認。

[程式 a261bda](https://github.com/Lucypigr/21-RPG/commit/a261bda887209192e234d881aaa7350dea7952c8) 與 [Pages e58f795](https://github.com/Lucypigr/21-RPG/commit/e58f79590335ec367265c47270d77486aa085d39) 經 [Actions 53158338338](https://github.com/Lucypigr/21-RPG/actions/runs/53158338338) 成功發布。[正式站](https://lucypigr.github.io/21-RPG/) 45/45 檔案與 version.txt 核對一致。WebKit 390×844 新局、舊檔、全押 20 金爆牌、首戰回復 20 金、重播不重領、6 金加 3 券折成 15 金及八人戰通過。普通與親衛各 8000 局固定策略模擬，每戰全押通關率分別 83.5%、60.8%。

### G02 0.6.5 英雄說明與品質辨識 · 2027-01-01 台灣

- 以 feat/fatecards-act1 的 6da11d0 為基準。編隊養成直接列能力、普攻、技能、所有特性與存在的主契、刻印。轉職可在選擇前閱讀三路效果與用途，保留動作預覽與確認。
- 20 名英雄、15 條轉職、41 項特性、10 種命契（含舊版混沌）、24 件裝備已對照戰鬥和養成規則。名稱、邊框與品質標籤同步，窄螢幕直排候選。保留金幣下注、原戰鬥數值、存檔格式。無新增貨幣、圖像或費用。
- 9 套 94 項測試通過，另跑 Chromium、WebKit 手機模擬、15 路轉職確認與正常速度五站通關。iPhone 真機與主觀閱讀感受待玩家確認。驗收細節見 docs/ACCEPTANCE.md。

2027-01-02 台灣發布核對。[程式 0a2cbd4](https://github.com/Lucypigr/21-RPG/commit/0a2cbd44316b3d8777c392ae5f214ee8a2026287) 已推送工作分支。[Pages 04f02de](https://github.com/Lucypigr/21-RPG/commit/04f02dea381077eeb9ce90c8805f6dd1c3d1b140) 經 [Actions 53163070459](https://github.com/Lucypigr/21-RPG/actions/runs/53163070459) 成功發布。[公開站](https://lucypigr.github.io/21-RPG/) 45/45 檔案一致，version.txt 對應程式提交。WebKit 390×844 公開站新局、舊檔八對六、20 名英雄、15 條轉職說明與圖鑑檢查通過。四倍速模擬偶有慢幀，見驗收紀錄。公開 Chromium 受測試環境憑證信任錯誤限制，iPhone 真機待驗證。main 仍為 574b060。

### G02 0.6.6 · Dark Ages 手機介面 · 2027-01-02 台灣

- feat/fatecards-act1 由 027afa7 接續。用 Sites 取得認可預覽的專案截圖，從 Hypnobius 免費下載 Dark Ages UI v1.0，採用實際 PNG 的九宮格框、三段量表、低飽和藍色與古銅按鈕、羊皮紙牌面。授權與建置流程見 ASSET_CREDITS.md。沒有上傳原包、圖集或單獨圖塊。額外支出 NT$0，無生成式圖片。
- 首頁、旅程、佈陣、下注、抽牌、召喚、編隊、圖鑑、裝備、承襲、轉職、營火、戰鬥、結算、設定共用新風格。點數與風險並列，下注前調額，停牌前看結果。英雄頁保留四品質文字，補普攻次數、嘲諷、治療與裝備提示。未改傷害、金幣、召喚、成長、存檔與戰鬥規則。
- 9 套 94 項通過。乾淨重建比對一致，20 英雄、15 路線、41 特性、10 命契、24 裝備已查。完成正常速度五站通關及手機尺寸操作驗證。詳見 docs/ACCEPTANCE.md。待玩家確認 iPhone 真機上的可讀性、四倍速與美術手感。

2027-01-02 台灣發布核對。[程式 ba79829](https://github.com/Lucypigr/21-RPG/commit/ba79829f04a5c6a699abb9bea1c71deffc2ac4ec) 已推送工作分支。[Pages ebc4358](https://github.com/Lucypigr/21-RPG/commit/ebc43587fc18dd95118350003078b6599ef7959b) 經 [Actions 53172619152](https://github.com/Lucypigr/21-RPG/actions/runs/53172619152) 成功發布。[試玩站](https://lucypigr.github.io/21-RPG/) 45/45 檔案比對一致，version.txt 對應程式提交。公開 WebKit 驗證 11 個介面元件、英雄圖鑑、20 名英雄、15 條轉職說明、全押、爆牌、舊檔遷移及八人對六敵。main 仍為 574b060。此版供主觀試玩，四倍速偶有慢幀，尚無 iPhone 真機結果。

## 2027-01-02 · G02 0.6.7 · 奇幻命牌
沿用核准預覽的七張遊戲圖集，替換牌面與背，新增飛牌、點數、21 點、爆牌、選角入隊四階演出。小螢幕結算左右分置。曾在 WebKit 發現 CSS 變數網址被跳脫，改為內嵌遊戲 JS 及原生像素裁切。無新增費用，未動 src/core、存檔及下注數值。新增逐牌像素與連點回歸、四品質實際召喚及重載測試。詳見 docs/ACCEPTANCE.md。

### 2027-01-02 台灣 · 0.6.7 公開站核對

[程式 0db2e72](https://github.com/Lucypigr/21-RPG/commit/0db2e7243dba3927a2b36a119b00724e8715a747) · [Pages 79d3b49](https://github.com/Lucypigr/21-RPG/commit/79d3b49a8a27383a8a0b2cb84c2cbf072e8828af) · [部署 53177560075](https://github.com/Lucypigr/21-RPG/actions/runs/53177560075) 成功。https://lucypigr.github.io/21-RPG/ 逐檔比對 45/45，version.txt 指向程式提交。main 留在 574b060。空白快取從 origin/gh-pages 重建七張整合圖集，產物位元組吻合。WebKit 390×844 公開站 site-check、五局召喚與重新載入、種子 3 連押至 17 點再爆牌通過。公開站截圖確認真實牌面和四品質演出。此後的文件提交不改變正式程式。
WebKit 首次演出有掉幀風險，同局連押三手 51.7–58.9 FPS，詳見驗收紀錄。待 iPhone 實測與玩家美術確認。

## 2027-01-02 台灣 · 0.7.0 五境遠征
從 0.6.7 擴充原戰場、下注與養成。低語森林後解鎖亡者古堡、永凍山脈、熔火地脈與命運深淵。合計 15 普通、8 精英、5 首領、15 奇遇、15 遺物、16 工坊操作、24 裝備。新增岔路預告、快速配裝、牌組記錄、圖鑑及備份。沿用作者 CC0 素材，來源與產物清單見 ASSET_CREDITS.md。新區域套用分層場景、天候與 23 列魔物姿勢。修復工坊點擊範圍、巢狀資源路徑與森林限定加成。118 項自動測試、1002 局六策略與手機尺寸驗收見 docs/ACCEPTANCE.md。額外支出 NT$0。

### 0.7.0 發布核對 · 2027-01-02 台灣
[正式試玩](https://lucypigr.github.io/21-RPG/) · [程式 5d448a1](https://github.com/Lucypigr/21-RPG/commit/5d448a13f7ef00863d911a950200a6e902186218) · [Pages 2880811](https://github.com/Lucypigr/21-RPG/commit/2880811ecf8f59de4d8aa18fa96fe43145280ef1) · [Actions 53191140349](https://github.com/Lucypigr/21-RPG/actions/runs/53191140349) 成功。公開站 version.txt 指向上述程式，55 個檔案逐位元比對相符。WebKit 正式首頁、戰鬥及八人試玩通過。另用種子 1 的遠征存檔在公開站 390×844 進入命運裁決者戰，暖機後 9.5 秒平均 60.5 FPS、P95 19 ms。未使用 iPhone 真機。此紀錄後補，不影響已部署程式。

## 2027-01-02｜0.7.1 詞綴與培養
- 09ade98 起，調整 src/core 的召喚、詞綴相容性、承襲、里程碑、首領結算與存檔。沿用角色素材與音畫設定，src/main.ts、court.css、expedition.css 同步召喚、品質色、英雄詳情及永久碎片。
- 新英雄靠永久升級起步，進階仍需培養及上陣。舊檔保留超前進階與 XP，超額詞綴依原序裁切，第一次寫入前另存快照。測試條件、各策略模擬及限制見 docs/ACCEPTANCE.md 0.7.1。
- 八人四倍速回歸發現幀時間升高，src/stage.ts 在單場快取 48 個受擊遮罩及 96 個數字圖，隊形繪圖修正每畫格最多一次，戰鬥仍每秒 20 tick。
- 0.7.1 已上線，程式 412af63，gh-pages 50faab4，[Actions 53197543348](https://github.com/Lucypigr/21-RPG/actions/runs/53197543348) 成功。公開 55 檔、八人戰及 WebKit 永久升級驗證通過。main 維持 574b060。

## 2027-01-02 台灣 · 0.7.2 自由布陣
從 40f7e74 接續。修正空欄位擠佔落點、點隊友意外換位、拖動射程未同步、舊版射程標記的座標誤差，以及小螢幕上的觸控吸附和點擊穿透。保留自動排列、候補及上陣人數。使用現有角色和背景，射程覆層為專案原創 SVG 與 CSS，無新增外部圖片、費用或授權。僅更新布陣與對應驗證。
- 0.7.2 已上線。[程式 e42b536](https://github.com/Lucypigr/21-RPG/commit/e42b536) · [Pages 4b9dd03](https://github.com/Lucypigr/21-RPG/commit/4b9dd03) · [Actions 53200230043](https://github.com/Lucypigr/21-RPG/actions/runs/53200230043) 成功。公開 55 檔逐位元一致，WebKit 驗證正式站 1、3、6、8 人布陣、重載與入戰。main 維持 574b060，真機手感待驗證。

## 0.7.3 · 2027-01-02 緊密布陣與正圓雷達
- 基準 40fefa9。上陣腳點最小間距從 72 降至 16。拖到小於 16 才跟最近隊友換位，點到重疊按鈕時選離點擊位置最近的按鈕中心。可緊貼及部分重疊。存檔格式不變，舊版不接受新緊密陣形，避免降版。
- 腳下青色正圓是等比例戰鬥雷達。半徑採 attackRange，敵點使用戰鬥的橫向 1.5、縱深 0.32 比例，對照敵人頭上紅標。判斷射程看紅點，勿用受透視影響的立繪位置判讀。保留原傷害、射程與尋路。SVG 原創線條，無新增資產或費用。
- 已發布 e2b3bed 至 gh-pages 8128758，[Actions 成功](https://github.com/Lucypigr/21-RPG/actions/runs/53201422837)，55 檔一致。WebKit 公開站八人貼身選取、重載、開戰與 site-check 通過。Chromium 本機通過，連公開站遇 ERR_CERT_AUTHORITY_INVALID。

## 0.7.4 · 實際攻擊範圍 · 2027-01-02 台灣
- 取代 0.7.3 的雷達與 0.7.2 的橢圓。選取英雄，腳下只顯示一個半透明黃色正圓。拖曳可預覽，選取時按「開戰」保留圈。戰鬥中可點我方英雄切換，點空地取消。行軍與結束不顯示。
- 以雙方腳點為準。480×600 存檔座標對應 720×720 戰鬥空間，橫向 1.5、縱向 1.2。布陣及戰鬥同一比例，移除只在畫面推開角色的位移。裝置寬高不影響模擬。維持 16 最小布陣間距、存檔欄位、職業射程、傷害與冷卻數值。
- 圈邊算入內。優先從圈內挑主目標，圈外直線追到邊界，冷卻可邊走邊倒數。出手前再次確認，沒有合法敵人就不命中。保留群攻、護衛代傷、持續傷害與友方支援效果。接敵距離與時間會改變，舊戰鬥以新規則重播時可能得到不同結果。
- [程式 5d7ca99](https://github.com/Lucypigr/21-RPG/commit/5d7ca99) 已發布至 gh-pages ab71fb1。[Actions 53202773592](https://github.com/Lucypigr/21-RPG/actions/runs/53202773592) 成功，正式 55 個檔案逐位元一致，公開站 WebKit site-check、range-live 通過，main 保持 574b060。

## 2027-01-02 · v0.8.0 永痕 V1
從 v0.7.4 延續。本版只做卡片。首次實際結算才顯示永痕，長按節點比較與購買，下一局生效。15 節點分看牌、救牌、改牌，新增可自選的撿碎片英雄能力。原有角色、布陣、賭注、工坊、成長和存檔沿用。永痕獨立記帳，用冒險資格和雙分頁鎖防重。舊進度不追溯補發。像素符號為原創程式繪製，無新增生成圖、服務或費用。
149 項測試通過。兩引擎手機尺寸試玩，雙分頁購買、舊戰鬥同時結算、存檔重載和正常單局存檔回填驗證防重。六策略 72 場遠征中 61 通關、11 戰敗。瀏覽器模擬不能代替 iPhone 實機，玩家手感待確認。詳細數據與指令見 docs/ACCEPTANCE.md。

### v0.8.0 發布核對 · 2027-01-02
[正式試玩](https://lucypigr.github.io/21-RPG/) · [程式 0d83b6e](https://github.com/Lucypigr/21-RPG/commit/0d83b6e)（feat/fatecards-act1） · [gh-pages 47fb9b0](https://github.com/Lucypigr/21-RPG/commit/47fb9b0) · [Pages 53205213536](https://github.com/Lucypigr/21-RPG/actions/runs/53205213536) 成功。除 .nojekyll 外 55 個公開檔案與發布分支逐位元組相符，version.txt 指向上述程式。main 保留 574b060。公開 WebKit 驗證既有圖集、單人及八人戰鬥。後續文件提交不更動遊戲版本。
公開 WebKit 320×568 首次戰敗實收 6 枚，回首頁、重載及重匯結算前單局均未重發。另用隔離測試錢包核對節點、複製、收益能力、爆牌待決重載及兩種結算。iPhone 真機未測。

## 2027-01-02 · v0.9.0 永痕 V2 英雄技能樹
既有永痕星圖向下延伸培養、招募及隊伍戰術共 15 點，三線各 330 枚。新召喚等級上限 Lv.3，Lv.5 才轉職，起始 XP 不可回收。分配承襲和轉移詞綴皆有預覽與交易記錄。代受、撤退、補位自動發生，補位者加入戰報，死亡加成保留真實戰鬥紀錄。修正試玩中發現的重抽按鈕穿透、改職卡片過大及候補戰報缺列。原創像素圖示與程序音效，未使用 AI 圖片或新增支出。
168 項測試通過，兩引擎手機視窗及 504 次策略試玩。相同 72 局未開英雄永痕 61 局通關，全開 69 局通關，培養線在此打法收益最高。試玩站採獨立存檔，第一次開啟可接續同瀏覽器 V1 快照。未驗證 iPhone 實機。前端存檔無法抵禦刻意竄改整站資料。

[英雄永痕試玩](https://lucypigr.github.io/21-RPG/hero-v2/) · [程式 4757893](https://github.com/Lucypigr/21-RPG/commit/4757893)（feat/fatecards-act1） · [發布 7f7f8f9](https://github.com/Lucypigr/21-RPG/commit/7f7f8f9) · [Pages 53248177263](https://github.com/Lucypigr/21-RPG/actions/runs/53248177263) 成功。公開子目錄 55 個檔案逐一比對相符。WebKit 公開版完成單人及八人戰鬥檢查，320×568 隔離樣本通過購買、招募、重抽、改職、承襲、戰術與結算，390×844 驗證舊局單向帶入、備份及重新開啟正式站。試玩進度不回寫。正式首頁仍為 0d83b6e，main 仍為 574b060。後續文件提交不變更遊戲版本。iPhone 真機與主觀手感待驗。

## 2027-01-02 · v0.10.0 永痕 V3 地圖技能樹
沿用 V2，單一永痕樹追加 18 點共 1170 枚，總數 48。通過第三境可從 22 種能力抽選。新旅行、交換、星夜、封印及金牙遭遇沿用原 33 站。五種風險能力可選，兩波同場。收益 5／10／15 取最高，含撿碎片與拾光共限 20%。保留卡片與英雄、射程及原有存檔。追加像素圖示、商人、王影、霧粒及程序音效。無 AI 圖片與新增支出。
180 項通過，648 局多種子自動冒險中 48 點普通、夜行、夜行再接逐站挑戰分別通關 67、50、25 局（每組 72）。試玩存檔獨立，不回寫舊站。真機與主觀手感待驗。留意夜行全接及自動交易下部分隊伍壓力。

[試玩站](https://lucypigr.github.io/21-RPG/map-v3/) · [程式 b745c15](https://github.com/Lucypigr/21-RPG/commit/b745c15741b912846b0405c4ba71930a6b467bf5)（feat/fatecards-act1） · [發布 647f211](https://github.com/Lucypigr/21-RPG/commit/647f211) · [Actions 53250562276](https://github.com/Lucypigr/21-RPG/actions/runs/53250562276) 成功。55 個檔案一致，公開 WebKit 驗證存檔隔離、購買、重抽、雙選、五種遭遇、雙波、毒霧、強襲與王影。正式站 0d83b6e、英雄試玩 4757893、main 574b060 保留。後續驗收工具及文件未改動部署。
Chromium 33 站新局通關。八人 390×844 同場 V2→V3 的 P95，Chromium 三輪中位 16.7→16.7 ms、WebKit 七輪 20→19 ms。六人 WebKit 載入多 44 ms、P95 多 1 ms，真機待驗。初次 Chromium 八人開戰波動，追加 12 組輸入後中位數兩版均約 40 ms。詳見 docs/ACCEPTANCE.md。

## 2027-01-02 · v0.11.0 五系二轉
沿用永痕 V3，5 個基礎、15 個一轉各分兩條二轉，共 50 種職業型態。保留 Lv.5、7、8 的分支與上陣前置，Lv.9、10 累積 680、850 XP，英雄頁二選一。圖鑑補全兩條能力、動作外觀與限制。皇家護衛可指定隊友，其他能力自動觸發。保留原職 ID、培養、牌契、裝備、詞綴及射程。二轉不進召喚池，改職不重發獎勵。
沿用既有授權像素角色與自製裝備，30 套 1,440 格，事件特效同時上限 20，無額外支出。15 套 200 項通過。兩組各 72 局皆通關 62 局。Chromium 實際操作自新局培養旋風劍士，古堡初戰超時後從戰前副本改配裝，通關五境。Linux Chromium、WebKit 觸控模擬通過。未測實體 iPhone。預覽使用獨立存檔，正式站與 main 保留。玩家主觀手感、美術待試玩。

[完整冒險](https://lucypigr.github.io/21-RPG/classes-50/) · [四組二轉試玩](https://lucypigr.github.io/21-RPG/classes-50/?trial=masters) · [程式 b9e6f07](https://github.com/Lucypigr/21-RPG/commit/b9e6f0720146c763f8f45326b9cc15bb15a02883) · [Pages a69fac3](https://github.com/Lucypigr/21-RPG/commit/a69fac39c7c270516c7463f34a78c8c9cb873fbd) · [部署 53320516692](https://github.com/Lucypigr/21-RPG/actions/runs/53320516692)

Pages 部署成功，146 份預覽檔案與 gh-pages 一致。公開站已核對圖鑑、四組試玩 30 個職業、皇家護衛選擇與重載、八人出戰及結算。main 保持 574b060，首頁程式 0d83b6e、永痕 V3 b745c15 不變。後續僅更新驗收紀錄，預覽維持程式 b9e6f07。八人二轉 Chromium 60.0 FPS、P95 16.8 ms，WebKit 60.2 FPS、P95 23 ms。WebKit 六人 56.9 FPS、P95 25 ms，列為真機觀察項目。

公開驗證使用 Linux WebKit 26.0。雲端 Chromium 連線遇 net::ERR_CERT_AUTHORITY_INVALID，保留原錯誤，改用 WebKit 執行相同的隊伍切換與試玩流程。Chromium 的遊戲操作和效能為本機建置測試。無實體 iPhone 證據。

## 2027-01-03 · v0.12.0 極簡像素介面
- 基準 ab25b99，feat/fatecards-act1。首頁保留首次收益解鎖永痕，選角直接列射程。戰場、牌桌、召喚選角、布陣、養成、承襲、轉職、二轉、編隊指令、圖鑑、路線、商店、工坊、事件、改牌、遺物、戰報與設定共用介面樣式。點選、鍵盤或長按查看技能與詞綴，永痕可直接看價格。詳情保留觸發條件及購買確認。
- 變更集中 src/pixel.ts、pixel.css、main.ts、roads.ts、eternal-ui.ts、settings.ts 及 trial.ts。職業、攻擊、費用和存檔格式不變。獨立 /pixel-ui/ 使用 pixel-ui: 前綴，不讀寫其他入口進度。?trial=masters 是八人二轉展示，不存檔。
- 15 套 200 項規則測試、手機寬度 320/390/430、裝備欄位、圈內外驗證、四品質召喚、承襲養成、遠征首領、永痕、改牌、重播及結算的分段證據見 docs/ACCEPTANCE.md。新增 tools/pixel-ui.mjs、pixel-perf.mjs。無新付費或生成圖片。
- 尚待實機 Safari 效能、安全區、使用者美術與手感確認。Notion 以「命牌」、「21-RPG」、「Fatecards」搜尋，沒有辨識出專案日誌，另附增量文字。

WebKit 八人獨立測試 基準，八次平均 40.5 FPS，平均 P95 53.6 ms。
WebKit 八人獨立測試 候選，八次平均 37.8 FPS，平均 P95 59.8 ms。

兩輪合併，各八場的 Linux WebKit 未穩定達到 60 FPS。基準每場 26.8～51 FPS，候選 29.2～46.8 FPS，候選均值偏低。Chromium 八人複測 58.4 → 59.2 FPS，P95 16.8 → 16.7 ms。個別頻率受雲端排程影響，無法據此排除 WebKit 退步，尚待實機複驗。

[試玩](https://lucypigr.github.io/21-RPG/pixel-ui/) · [八人二轉](https://lucypigr.github.io/21-RPG/pixel-ui/?trial=masters) · [程式 0af11a2](https://github.com/Lucypigr/21-RPG/commit/0af11a2dbb00711a9aadc23ed3f5c47807c171a1) · [Pages 03116e0](https://github.com/Lucypigr/21-RPG/commit/03116e0947d3abb635810e8d010bbab706f1f4b9) · [部署紀錄](https://github.com/Lucypigr/21-RPG/actions/runs/53337111201)

公開預覽 146 份檔案逐一比對相符，包含 version.txt。Linux WebKit 公開入口確認資源、圖鑑、下注、養成、讀檔、二轉、八人戰鬥與結算。main 維持 574b060，原入口及其他試玩網址未變更。本次回填僅更新驗收與交接。
