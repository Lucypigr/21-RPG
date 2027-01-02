# 第一幕交接 · 0.1

基準為 [Lucypigr/21-RPG](https://github.com/Lucypigr/21-RPG/commit/574b060e4d0cb89acec06a519574a01a271c623f) 的 README。工作分支 feat/fatecards-act1，未推送到公開倉庫。完整企畫在 GDD.md，僅本次第一階段獲授權。不可更動 main 或發布。使用者指定繁中、NT$0、強制 Instant 關、省 Token 關。

## 啟動及重現
在專案執行 npm ci、npm run build、npm run preview。瀏覽器開啟 Vite 顯示的網址，附加 ?seed=3 可重現驗收局。新冒險選鐵杉守望，抽至 18，遇三選一取第一位。先將月刃給守衛，再由守衛承襲第二位英靈。每次回營召到六人或券用完，給守衛穿杉甲及星環。新局不帶查詢參數會產生新種子。

靜態包為 dist，npm run build 後執行 node tools/offline.mjs 可另產生上一層的 Fatecards.html。單檔以桌面 Chromium 開啟，手機請優先用同一個 HTTPS 來源測試。存檔鍵 fatecards-act1-v1，file、localhost 及其他網站彼此獨立。進行中的戰鬥重載後從戰前狀態重播。清除網頁資料會失去進度。

## 接續
先看 docs/ACCEPTANCE.md、docs/DEVLOG.md 和 ASSET_CREDITS.md。可在實機用同一 seed 檢查觸控、背景返回、音效及首領幀率。前景戰鬥事件以 20 Hz 模擬，特效在 stage.ts。後續再做逐格姿態、更多裝備與特性、分支探險、牌庫改造、跨版存檔與完整音樂。切勿把全企畫後四階段當作已完成。

## 2026-12-31 發布更新
本次已獲授權並完成推送及部署，以此更新前述未發布狀態。正式入口 https://lucypigr.github.io/21-RPG/ ，程式 e1bc052，gh-pages d1d4c88，部署紀錄見 docs/DEVLOG.md。後續文件提交不改變線上程式。main 未修改。

## 0.2 美術修訂
先看 docs/ART.md。npm ci 後可用 npm run art 重製圖集及邊框，npm run build 後 npm run preview。tools/profile.mjs 使用舊存檔；tools/play.mjs 走正常入口。seed 3 操作仍同上，第一幕六格、兩格預留。驗收資料見 docs/ACCEPTANCE.md。保持設定鍵與同源路徑。後續優先取得 iPhone 實際動態、觸控及溫控證據，不自行進入下一階段。

### 2026-12-31（台灣）0.2 已上線

[正式入口](https://lucypigr.github.io/21-RPG/) 現行程式為 feat/fatecards-act1 的 46cb0d8，發布分支 gh-pages 為 cd6d179，已取代上方 0.1 發布紀錄所指版本。26 個檔案逐一比對一致，公開站 WebKit 觸控可進入首戰及暫停。此次僅回填文件，毋須重建。iPhone 真機仍待驗證。

## 0.3 · 第二次視覺修訂（2026-12-31 台灣）

開發基準 88608da，仍在 feat/fatecards-act1，沿用第一幕 v1 存檔與 20 Hz 自動戰鬥。先讀 docs/ART.md 末段。選角、命牌決策、編隊與戰報已分層，首戰依人數拉近，滿編依原站位分排，敵方摘要會切換到下一個存活敵人。三種戰鬥取樣用 node tools/profile.mjs，原速片段用 node tools/duel.mjs，詳細驗收見 docs/ACCEPTANCE.md。實機 Safari 工具列、長時間溫控仍待實測。維持現有六格與兩個保留位，沒有授權開始下一 Goal。

### 0.3 正式版（2026-12-31 台灣）

目前[公開入口](https://lucypigr.github.io/21-RPG/) 已驗證為 3ef0351，gh-pages 25c4917，[部署成功](https://github.com/Lucypigr/21-RPG/actions/runs/52867565111)。其後日誌提交不更新遊戲。WebKit 六人 1× 複核 35.5 FPS、P95 32 ms，低於 0.2 的 44.4 FPS。後續優先檢查真機滿編幀時間、密集浮字與掌溫。

## 0.4 第一幕（2026-12-31 台灣）

從 feat/fatecards-act1 的 ca9e710 接續，正式站原為 3ef0351。使用者已授權推送此分支和發布 gh-pages，維持 main 不變。第一幕止於低語森林，六個可上陣位置，兩格仍保留。Phaser 3.90、數值、技能與 fatecards-act1-v1 不變。舊版 AI 圖禁止復用或加工。後續先看 AGENTS.md、docs/ART.md、ASSET_CREDITS.md、docs/ACCEPTANCE.md，正常建置使用 git 內的成品即可。重製動物需另外取得原始包。角色、場景和戰鬥修改在 tools/atlas.mjs、tools/effects.mjs、src/stage.ts，介面在 src/main.ts 及 src/style.css。正式站試玩請直接用同一 Safari 網站來源，沿用原檔。保留 iPhone 實機橫直向、長時間幀率和密集命中可讀性待核對。

0.4 已於 https://lucypigr.github.io/21-RPG/ 發布，version.txt 指向 b619d57，部署 9ad2d1c，Actions 52955617747 成功。兩個瀏覽器均完成通關再開，Chromium 另驗敗北重試。正式入口用 node tools/site-check.mjs https://lucypigr.github.io/21-RPG/ 核對成功，見 docs/DEVLOG.md。此後的檢查工具提交不改版。下一個實機驗收重點是六人鹿王戰、快轉及背景切回，勿清除原存檔，未進入 Goal 2。

## G02–G05 永久品質規範（優先於舊版交接及候選清單）

每一階段都必須在完成玩法時，同步完善相關角色和場景美術、介面、動態、操作與音畫回饋，也要處理當時最影響玩家體驗的既有視覺缺陷。G04 及後段繼續全局精修，不將其他階段的美術工作全部延後，也不以未達商業成品品質作為阻擋合理開發的理由。保留玩家對風格和操作的主觀驗收。

禁止生成式 AI 圖像及所有衍生圖，包括生成補幀、重繪、濾鏡加工與歷史圖片。使用來源可追溯、條款允許公開專案與網頁發行的人類創作素材和一般程式繪圖。先實作能玩的代表場景，驗證動畫原點、互動與授權，再批次套用與回歸。未驗證的來源不得進入正式版。持續維護 ASSET_CREDITS.md、docs/ART.md 與同場景實測證據。

## 0.5 · Goal 2 養成與小隊（2026-12-31 台灣）

優先讀本節。上一版程式 b619d57、分支文件 2c7392b、Pages 9ad2d1c。保留 feat/fatecards-act1 及 gh-pages 分工，main 不寫入。遊戲仍為 Phaser 3.90 的低語森林，未進入 G03。命契、英雄、裝備與特性定義見 src/core/{traits,build,run}.ts，戰鬥於 battle.ts，顯示於 stage.ts 與 main.ts。新圖集、來源和重製方式見 docs/ART.md、ASSET_CREDITS.md。

- 手機入口為「編隊養成」內的能力與命契、比較裝備、命魂承襲、旅團圖鑑。每三擊施放技能，滿 3／5／8 級按順序選擇分支。營火補給買擴位後，第七、第八名可由候補點入格子。在迎戰鹿王前還能切換六敵親衛挑戰。一般首領仍為三敵。
- 進度鍵 fatecards-act1-v1。舊檔先在記憶體補欄位及裝備格，第一次成功修改前把原文另存 fatecards-act1-v1-before-g02。不可清除使用者存檔。新版本原子消耗以 rev、素材 ID、鎖定、最愛、二次確認、Web Locks／IndexedDB 及單次進度寫入保護。進行中戰鬥重載從戰前重播，戰報重播不再給獎。舊戰報無快照時不顯示重播。
- 執行方式見 docs/ACCEPTANCE.md。tests/saves/goal2-eight.json 為 seed 3 實際操作存檔，勿覆寫舊版 map0、map4 樣本。tools/profile.mjs before 只測三組歷史樣本，after 另含八人一般和親衛戰。先建置再分開效能與錄影。注意首領戰支援偏強、三人單核心風險較高。沒有 iPhone 真機證據，仍需觀察發熱、方向切換、長時間快轉和密集技能辨識。玩家主觀美術驗收保留。

0.5 正式站 https://lucypigr.github.io/21-RPG/ 已核對，程式 d48c754、部署 a681a1a、Actions 52967859919 成功。使用 node tools/site-check.mjs https://lucypigr.github.io/21-RPG/ 核對新局及八人親衛戰。後續文件提交僅回填驗收狀態。詳見 docs/DEVLOG.md、docs/ACCEPTANCE.md。

## G02 介面修訂 0.5.1（接續請優先讀此節）

從 feat/fatecards-act1 的 f63a266、公開版 d48c754 接續。沿用 Phaser 3.90、20 Hz、原有 20 位英雄、41 項特性、24 件裝備及第一幕流程。此節取代舊格位與獨立召喚頁說明。主畫面上方持續顯示敵我戰場，戰前、戰後在下方抽停，入場或加入候補。編隊養成、補給、圖鑑及承襲為浮層。戰鬥只看自動演出、暫停與速度。

- 選英雄再點青色範圍，或直接拖曳。選兩人可換位，從候補列選人後點隊員可替換。上限初始六名，營火補給依序各付兩金解鎖至七及八名。必要時選「自動排列」重設位置。
- slots 保留名單和名額以相容既有 v1。field 保存 480×600 基準座標，合法中心 x 52–232、y 128–550、最小間距 96。舊檔依原名單套用分散起點，首次修改前另備份至 fatecards-act1-v1-before-field。欄位損壞拒絕載入。以實際座標計算距離、鄰近、護衛及治療；起點 x ≥ 148 為前線。舊戰鬥快照載入後採新版邏輯重播，結果可能不同，戰報重播不重發獎勵。
- 核心見 src/core/field.ts、battle.ts、run.ts，顯示見 main.ts、stage.ts、style.css。測試見 tests/field.test.ts、tools/field.mjs 與 docs/ACCEPTANCE.md。保留 NT$0、禁生成式圖片、每階段同步美術及工程自主權。未開始 G03。

0.5.1 正式站 https://lucypigr.github.io/21-RPG/ 已核對。程式 ca82155、gh-pages 1252e67、Pages run 52976207378 成功。文件回填不改部署內容。後續優先檢查 iPhone 滿編幀時間，WebKit 模擬的短測有退步，數據詳見 docs/ACCEPTANCE.md。

## G02 戰鬥修訂 0.5.2（最新接續）

基準 a652952，原正式版 ca82155。沿用 0.5.1 的存檔、養成、20 Hz 判定與自由站位。從遊戲續玩，至首領前營火補給開啟親衛挑戰，返回後開戰；或直接開始新局測試單人戰鬥。程式在 src/stage.ts、main.ts、style.css，素材重製與驗收看 docs/ART.md、docs/ACCEPTANCE.md。不得將舊版 20 列待機圖混入新版。每個里程碑持續檢查配件與快動作對位、多人命中重疊及 iPhone 效能。沒有開啟 G03。

0.5.2 正式程式 3982d19，gh-pages 113607a，Pages 52984510237 已成功並核對公開版本。新版局部避讓及全角色素材已上線。WebKit 8 對 3 的短測出現退步，縮小畫布未一致改善，保留 480×600。此後的文件回填不更新遊戲版本。

## G02 月下淺灘 0.5.3（接續此處）

從 feat/fatecards-act1 文件基準 63c8b9d、舊站 3982d19 接續。入口及存檔相容規則同上。戰鬥繪製改用 src/stage.ts 的 Canvas 2D 和 src/bounds.ts，未改 src/core。素材來源見 ASSET_CREDITS.md，重製流程見 docs/ART.md。npm ci 後使用 npm run check、npm test、npm run build、node tools/art-check.mjs。npm run preview 後依 docs/ACCEPTANCE.md 進行操作及錄影。保留舊版戰報和影片作對照。

尚未通過使用者主觀驗收，勿開啟 G03。下一步以 iPhone Safari 實玩確認觸控、群體傷害瞬間的可讀性、配件對位及幀時間。需繼續改善角色共用動作、野獸與人形像素密度差異。不得引入生成式圖片、付費素材或改寫既有存檔。

2027-01-01 已發布 9b2b7c3 至 gh-pages 665185a。Pages 52998381231 成功，已驗證 https://lucypigr.github.io/21-RPG/ 。文件回填不改遊戲產物。雲端 WebKit 滿編有明顯卡頓。基準、波動、測試限制及重現方式見 docs/ACCEPTANCE.md。下一輪先用同檔重測，分開檢查文字合成、圖集上傳與 HUD 更新成本。

## G02 0.5.4 影僕試玩

以 feat/fatecards-act1 的 a8f7f3b 接續。召喚師與守護靈的事件分開，新增可選的 spiritOwner 作為演出識別。保留原本傷害、護盾、持續時間及 v1 存檔。進遊戲以幽影召魂者上陣並等待自動施放影僕。沒有該英雄可看同場景測試錄影。tools/spirit-test.ts 只修改隔離瀏覽器的測試副本，不會改玩家存檔。

素材及驗證詳見 ASSET_CREDITS.md、docs/ART.md、docs/ACCEPTANCE.md。後續保留原始召喚時序檢查，繼續關注多人施法重疊、手機長幀和其他英雄共用姿勢。維持 G02，未取得使用者主觀驗收。

0.5.4 已發布。程式 7254000，gh-pages 5e9c326，Pages 53000971704。正式站 https://lucypigr.github.io/21-RPG/ 已確認版本。文件回填不改部署。保留 iPhone、WebKit 長幀、Chromium 公開站憑證與主觀驗收待辦。

## G02 0.5.5 手機試玩

工作分支 feat/fatecards-act1。從 1419cdb 的交接、7254000 的遊戲接續。新增 ?trial=solo 與 ?trial=eight，從戰前拖曳或點選調整，再按「開始戰鬥」。未帶試玩參數為正式遊戲。src/trial.ts 僅接受兩種場景，試玩使用頁面內 Map。src/main.ts、sound.ts 一併使用該儲存介面。不把外部存檔傳入網址，重整後回到試玩預設站位。使用者不必覆蓋冒險檔即可驗收。仍須驗證實體 iPhone 與主觀美術品質。維持 G02，未授權更動 main。

0.5.5 正式程式 422fbd9、gh-pages 0212c4a、Pages 53002425712。正式站 https://lucypigr.github.io/21-RPG/?trial=eight 可直接接受主觀驗收。先查看 docs/ACCEPTANCE.md 的首次恢復暫停測試頁關閉紀錄。後續待實機表現與玩家評語，未宣告達標。

## G02 0.5.6 斬擊可讀性

從 a0d22c6 接續，維持 ?trial=solo 與 ?trial=eight 試玩連結及正常入口。重製方法見 docs/ART.md，測試限制見 docs/ACCEPTANCE.md。後續請保留影僕同步、刀光出手和試玩隔離測試。不要將控制時鐘畫格當成實機幀率。等待玩家對實際畫面、影片與 iPhone 操作的判斷，未開始 G03。

2027-01-01 · 0.5.6 c789a00 已上線（gh-pages edd7d42，Actions 53004159773）。詳見 docs/ACCEPTANCE.md。待玩家核對 iPhone 八對六刀光遮擋及結算幀時間，追蹤 WebKit 長幀與共用招式，保留試玩存檔隔離。

### 0.5.7 · 小隊行進

基準 995840a。從 ?trial=solo 點開始戰鬥確認正常大小與行進後接敵。請保留隊伍人數與角色比例無關的設定。啟動預覽後執行 node tools/march.mjs 和 node tools/trial.mjs，留意減少動態效果會略過開場。未變更核心、存檔與分支政策。

程式 a5aa0fd、gh-pages 2d49018、Actions 53015416693 已核對。WebKit 正式站單人步行及滿編入口通過，詳見 docs/ACCEPTANCE.md。

### 0.5.8 全隊冒險

從 1a12788 接續，?trial=eight、?trial=solo 都有遇敵前約 3.9 秒行進，獲勝後再走約 2.45 秒再結算（1×）。勿恢復人數限制或依人數縮放。啟動 npm run preview 後執行 node tools/march.mjs 驗證步態、視差、暫停、倍速、遇敵停止與勝利後再出發。未改動戰鬥核心與存檔。手機真機體驗待玩家驗收。
程式 1c16b2f、gh-pages e9f8f5c，Actions 53085281690 成功。正式站單人及八人行進已驗證。WebKit 曾中斷一次，見 docs/ACCEPTANCE.md。

### 0.5.9 敵我同框

從 b8692a1 接續，取代舊版長距離行進。?trial=eight 和 ?trial=solo 都須從第一幀看到敵我，1× 約 1.4 秒後開始模擬，勝利後再行進 1.5 秒。預覽啟動後跑 node tools/march.mjs 驗證敵我圖框、步態與捲動。保留減少動態效果設定與原存檔。iPhone 實機仍待確認。
程式 f1894f9、gh-pages 1bae00a、Actions 53086421921 已上線並核對，正式 WebKit 兩種試玩通過。

### 0.6.0 遠程先攻

基準 b2939fc。用 ?trial=eight 觀察左下青羽獵手和左上幽影召魂者先攻。原本的單人試玩仍是燼刃。佈陣點選英雄可看射程。保留敵我同框、步行、實際距離判定與自動戰鬥。npm test 包含 tests/range.test.ts，預覽伺服器配合 node tools/march.mjs 實測投射物。iPhone 真機仍待驗收。
程式 c0b8f20、gh-pages 190f697、Actions 53088428627 正式站已核對。

### 0.6.1 · G02 職業進階與新手流程

接續 feat/fatecards-act1 的 4cae4b5，公開程式基準 c0b8f20。以本節取代舊版守衛開局說明。開新局選燼刃，首勝、第二勝分別開放守衛及祭司。編隊養成 → 命魂承襲 → 預覽三路 → 確認轉職 → 專精／強化／覺醒。用 ?seed=382 重現 tools/career.mjs 的完整流程。試玩新局會取代旅程，另開私密視窗可隔離舊檔。

兼容原 fatecards-act1-v1。首次寫入前保留原字串於鍵名加 -before-career 的位置，不覆寫既有備份。僅補 careerVersion，保留所有實例、裝備、牌契、進階職業與既有路線。測試見 docs/ACCEPTANCE.md。下一步為 iPhone 實測和主觀試玩，保留 G02 範圍，不改 main。

程式 49bcce5、gh-pages cd2c90a、Actions 53090853992。https://lucypigr.github.io/21-RPG/ 已核對 45 個公開檔案及 WebKit 新局、舊檔與八人戰。後續文件提交不改部署版本。
WebKit 320×568 有單次瀏覽器中斷，重跑通過，後續優先檢查 iPhone 長幀和穩定性。

## G02 0.6.2 · 2027-01-01

接續 feat/fatecards-act1 897b837，公開基準 49bcce5。從齒輪調整動效與配樂。新旅程選燼刃，點英雄查看射程，抽牌後進入編隊養成，完成承襲再查看三條路線。一般旅程沿用 fatecards-act1-v1 與既有備份，另存 fc-muted、fc-volume、fc-preferences-v1。?trial=eight 和 ?trial=solo 隔離於記憶體，不寫入一般旅程。

在 npm run preview 的 4173 埠，用 NORMAL=1 node tools/career.mjs 重現五站。node tools/gallery.mjs ship http://127.0.0.1:4173/ chromium 320,390,430,568,844,1280 檢視畫面。node tools/feedback.mjs chromium 核對十五路，node tools/endurance.mjs 查重播。效能命令與限制見 docs/ACCEPTANCE.md。維持 G02 和 main 原狀，不啟動 G03。後續優先用實機複查手勢區、旋轉、來電後聲音、八人快轉與實際手感，每個 Goal 同步改善美術。

正式程式 20759ad，gh-pages 4ef823c，Actions 53106412273。https://lucypigr.github.io/21-RPG/ 已逐檔核對 45/45。此後一筆文件提交只補核對紀錄。八人 WebKit 4× 仍有 73 毫秒 P95，設定恢復一次延遲未再重現，保留 iPhone 檢查。Notion 未定位到專案頁，增量見 docs/DEVLOG.md。

## G02 0.6.3 · 2027-01-01

接續 3ef6198。撤除裂隙石交易和爆牌轉換。restore 讀入即移除舊旗標，已買未用退 2 金，首次寫回前備份至 fatecards-act1-v1-before-refund。保留原有混沌英雄、候選與刻印。後續維持一般四敗保底，不重新開放購買。

程式 [660e660](https://github.com/Lucypigr/21-RPG/commit/660e660) 已發布至 gh-pages d41c048。[Actions 53154359929](https://github.com/Lucypigr/21-RPG/actions/runs/53154359929) 成功，[正式站](https://lucypigr.github.io/21-RPG/) 45/45 檔案一致。66 項測試通過，正式站 WebKit 舊檔退款、重載、25 點爆牌、圖鑑和八人戰通過。

## G02 0.6.4 · 2027-01-01

從工作分支 feat/fatecards-act1 301cfb7、公開 660e660 延續。開啟新旅程，選角後點「下注」，最低、±1、+5 或全押都只調整金額。切換點數預覽，再點金色按鈕扣款。營火與首領前可鍛造和探索。已取消補給商店和券制，裂隙石維持移除。

維持 fatecards-act1-v1。wagerVersion 1、hands、stake、gold 及完整牌堆同筆保存；舊檔首次寫回前備份到鍵名加 -before-wager。舊券折抵、已付未結算手牌及擴編詳見 GDD 0.6.4。不可在進入戰場、營火、兌碎片或重播時先重置底注。

npm run check、npm test、npm run build、npm run preview -- --host 127.0.0.1。另執行 node tools/wager-ui.mjs webkit 與 NORMAL=1 node tools/career.mjs。後者使用種子 382 完成五站、兩次解鎖、轉職強化覺醒及八人戰。node_modules/.bin/vite-node tools/wagers.ts 1000 和相同命令加 guarded 比較同一組分散種子。手感、iPhone 真機效能與熱降頻仍待實機。維持 G02，不改 main。

[程式 a261bda](https://github.com/Lucypigr/21-RPG/commit/a261bda887209192e234d881aaa7350dea7952c8) 與 [Pages e58f795](https://github.com/Lucypigr/21-RPG/commit/e58f79590335ec367265c47270d77486aa085d39) 經 [Actions 53158338338](https://github.com/Lucypigr/21-RPG/actions/runs/53158338338) 成功發布。[正式站](https://lucypigr.github.io/21-RPG/) 45/45 檔案與 version.txt 核對一致。WebKit 390×844 新局、舊檔、全押 20 金爆牌、首戰回復 20 金、重播不重領、6 金加 3 券折成 15 金及八人戰通過。普通與親衛各 8000 局固定策略模擬，每戰全押通關率分別 83.5%、60.8%。

## G02 0.6.5 · 2027-01-01 台灣
從 6da11d0 接續。開局選青羽獵手，編隊養成查看穿心與特性，Lv.3 直接看三路，旅團圖鑑看其他英雄、命契、裝備。src/core/run.ts、traits.ts、career.ts、build.ts 維護說明，src/main.ts 共用技能及特性畫面，src/expedition.css 管理配色和小螢幕。前版操作與存檔規則保留，沒有修改 main 或開始 G03。測試指令與限制見 docs/ACCEPTANCE.md。下一步由玩家確認真機可讀性及手感。

2027-01-02 台灣發布核對。[程式 0a2cbd4](https://github.com/Lucypigr/21-RPG/commit/0a2cbd44316b3d8777c392ae5f214ee8a2026287) 已推送工作分支。[Pages 04f02de](https://github.com/Lucypigr/21-RPG/commit/04f02dea381077eeb9ce90c8805f6dd1c3d1b140) 經 [Actions 53163070459](https://github.com/Lucypigr/21-RPG/actions/runs/53163070459) 成功發布。[公開站](https://lucypigr.github.io/21-RPG/) 45/45 檔案一致，version.txt 對應程式提交。WebKit 390×844 公開站新局、舊檔八對六、20 名英雄、15 條轉職說明與圖鑑檢查通過。四倍速模擬偶有慢幀，見驗收紀錄。公開 Chromium 受測試環境憑證信任錯誤限制，iPhone 真機待驗證。main 仍為 574b060。

## G02 0.6.6 · Dark Ages · 2027-01-02 台灣
工作分支 feat/fatecards-act1，基準 027afa7，先前公開程式 0a2cbd4。首頁開始，編隊可拖曳，下注調整金額後看牌桌，編隊養成查看技能與裝備。存檔鍵、戰鬥、經濟及 RNG 不變。未進入 G03。原始碼不附授權圖集，啟動方式見 ASSET_CREDITS.md。介面共用元件在 src/court.css，建置工具 tools/dark-ages.mjs 及 tools/fetch-dark-ages.py。驗收與限制在 docs/ACCEPTANCE.md。後續每個 Goal 需保持原作美術方向、非 AI、零費用及比較證據。下一步確認 iPhone 真機、實際觸感及主觀可讀性。

2027-01-02 台灣發布核對。[程式 ba79829](https://github.com/Lucypigr/21-RPG/commit/ba79829f04a5c6a699abb9bea1c71deffc2ac4ec) 已推送工作分支。[Pages ebc4358](https://github.com/Lucypigr/21-RPG/commit/ebc43587fc18dd95118350003078b6599ef7959b) 經 [Actions 53172619152](https://github.com/Lucypigr/21-RPG/actions/runs/53172619152) 成功發布。[試玩站](https://lucypigr.github.io/21-RPG/) 45/45 檔案比對一致，version.txt 對應程式提交。公開 WebKit 驗證 11 個介面元件、英雄圖鑑、20 名英雄、15 條轉職說明、全押、爆牌、舊檔遷移及八人對六敵。main 仍為 574b060。此版供主觀試玩，四倍速偶有慢幀，尚無 iPhone 真機結果。

## 2027-01-02 台灣 · G02 0.6.7 奇幻命牌
工作基準 5d9a61b，原公開程式 ba79829，原 Pages ebc4358。分支 feat/fatecards-act1，僅 gh-pages 交付，main 不動。未進 G03。開新冒險 → 選角 → 下注 → 抽牌或停牌 → 選人。21 點由實際三選一決定英雄。略過不重播交易。讀檔維持原存檔。
src/summon.ts 在儲存成功後讀取手牌或棄牌末尾，src/seal.js 使用 party 真實職業行與原逐格圖集，src/sound.ts 沿用混音器。素材還原見 docs/ART.md。驗證與限制見 docs/ACCEPTANCE.md。請於 iPhone Safari 確認點數、翻面、震屏、音量與四階視覺差異。未經使用者確認不作主觀結案。

### 2027-01-02 台灣 · 0.6.7 公開站核對

[程式 0db2e72](https://github.com/Lucypigr/21-RPG/commit/0db2e7243dba3927a2b36a119b00724e8715a747) · [Pages 79d3b49](https://github.com/Lucypigr/21-RPG/commit/79d3b49a8a27383a8a0b2cb84c2cbf072e8828af) · [部署 53177560075](https://github.com/Lucypigr/21-RPG/actions/runs/53177560075) 成功。https://lucypigr.github.io/21-RPG/ 逐檔比對 45/45，version.txt 指向程式提交。main 留在 574b060。空白快取從 origin/gh-pages 重建七張整合圖集，產物位元組吻合。WebKit 390×844 公開站 site-check、五局召喚與重新載入、種子 3 連押至 17 點再爆牌通過。公開站截圖確認真實牌面和四品質演出。此後的文件提交不改變正式程式。
WebKit 首次演出有掉幀風險，同局連押三手 51.7–58.9 FPS，詳見驗收紀錄。待 iPhone 實測與玩家美術確認。

## 2027-01-02 台灣 · Goal 3 / 0.7.0
起點 e85fdf4（公開程式 0db2e72）。工作分支 feat/fatecards-act1，靜態產物只發 gh-pages，main 保持 574b060。禁止移除已確認命牌演出、改用付費或生成式圖片、恢復補給券或裂隙石。技術索引讀取結果見 docs/ART.md。

開啟新冒險 → 選英雄（預設五境）→ 森林 4 戰與休整 → 每區 7 站 → 命運裁決者 → 結算再啟。舊局可直接在原網址繼續森林短途。遠征狀態見 src/core/voyage.ts；舊檔無 voyage，首次轉入新長途時保留 fatecards-act1-v1-before-g03。fc-atlas-v1 為跨局發現清單，與戰利品分開。整備選「路線遺物」看牌庫、圖鑑與改牌。編隊內「全隊配裝」只填空位。

驗收指令與限制見 docs/ACCEPTANCE.md。tools/quest.mjs 可從 evidence/quest-chromium-390/pointN.json 的既有站前存檔以 RESUME=N 續跑。無指定檔時直接新局。若大量重複王印達到同階 8 張上限，點「返回工坊」改選升階。未驗證 iPhone 實機熱負載、真人節奏及玩家主觀美術。先收集 iPhone 試玩結果，勿自行開始下一目標。

### 0.7.0 發布核對 · 2027-01-02 台灣
[正式試玩](https://lucypigr.github.io/21-RPG/) · [程式 5d448a1](https://github.com/Lucypigr/21-RPG/commit/5d448a13f7ef00863d911a950200a6e902186218) · [Pages 2880811](https://github.com/Lucypigr/21-RPG/commit/2880811ecf8f59de4d8aa18fa96fe43145280ef1) · [Actions 53191140349](https://github.com/Lucypigr/21-RPG/actions/runs/53191140349) 成功。公開站 version.txt 指向上述程式，55 個檔案逐位元比對相符。WebKit 正式首頁、戰鬥及八人試玩通過。另用種子 1 的遠征存檔在公開站 390×844 進入命運裁決者戰，暖機後 9.5 秒平均 60.5 FPS、P95 19 ms。未使用 iPhone 真機。此紀錄後補，不影響已部署程式。

## 最新｜2027-01-02 0.7.1 英雄平衡
工作分支 feat/fatecards-act1，以 09ade98 接續。正式入口 https://lucypigr.github.io/21-RPG/ ，由 gh-pages 發布，勿覆蓋 main。新局選擇旅伴和編隊底部都能展開永久碎片。保留 0.7.0 的長短局、工坊、圖鑑、手牌及隊伍。永久貨幣在 fatecards-act1-v1 的 growth，舊檔第一次寫入前備份至同鍵加 -before-growth。勿用新門檻撤銷舊英雄能力。演練種子 382 從新局打完五境，261 抽到傳說三選一。回歸、素材與跨局測試見本版驗收，後續追蹤手機實機與速召相較其他策略的長期表現。
- 0.7.1 已上線，程式 412af63，gh-pages 50faab4，[Actions 53197543348](https://github.com/Lucypigr/21-RPG/actions/runs/53197543348) 成功。公開 55 檔、八人戰及 WebKit 永久升級驗證通過。main 維持 574b060。

## 最新｜0.7.2 戰前布陣 · 2027-01-02 台灣
- 基準 40f7e74，feat/fatecards-act1 維護程式，gh-pages 發布，main 維持 574b060。正式網址 https://lucypigr.github.io/21-RPG/ ，加 ?trial=eight 或 ?trial=solo 可在獨立試玩局操作。
- 點英雄看範圍，點隊友改選，點地或拖曳移動，拖中心亮綠再放手換位。完成後由「完成」退出選取。候補仍走上陣或替換流程。無新增費用或圖片。存檔仍用 slots 搭配 field，未上陣欄位可以重合，召喚入隊才找落點。回舊版前注意舊版不接受擴大區域與較近間距。
- 底層 field.ts 存空間規則與距離轉換，battle.ts 與 main.ts 共用。不要把地面顯示座標當成戰鬥距離。測試見 docs/ACCEPTANCE.md 0.7.2。保留永久碎片、成長與 20 Hz 戰鬥。後續優先收集 iPhone 實機拖曳與換位手感。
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

## 2027-01-02 v0.8.0 永痕 V1
- 自 d7ed470 延續。首頁遊玩，實際冒險勝敗入帳後開永痕。長按查看，再確認購買，下次開局生效。只開卡片 15 節點。未進入英雄、地圖支線。技能與結算在 core/eternal、run、battle、voyage。星圖及手牌在 eternal-ui、eternal.css、main、summon。回歸見 docs/ACCEPTANCE.md。
- fatecards-eternal-v1 獨立保存總入帳、已購與本局資格，餘額由成本推算。交易中斷用 -journal 對原文復原。fatecards-act1-v1 首次遷移保留 -before-eternal。已結束舊檔不補發，進行中舊檔自接續後累計，先前死亡無法確認的已推進舊檔不給全勤。勿以匯入單局替換錢包，勿清除站點資料。靜態站無伺服器防止手動偽造或整站回滾。
- 既有首領永久碎片另用於召喚等級。保留黃色真實攻擊圈、手動布陣與全部原有系統。iPhone 實機操作和主觀美術待玩家確認。

### v0.8.0 發布核對 · 2027-01-02
[正式試玩](https://lucypigr.github.io/21-RPG/) · [程式 0d83b6e](https://github.com/Lucypigr/21-RPG/commit/0d83b6e)（feat/fatecards-act1） · [gh-pages 47fb9b0](https://github.com/Lucypigr/21-RPG/commit/47fb9b0) · [Pages 53205213536](https://github.com/Lucypigr/21-RPG/actions/runs/53205213536) 成功。除 .nojekyll 外 55 個公開檔案與發布分支逐位元組相符，version.txt 指向上述程式。main 保留 574b060。公開 WebKit 驗證既有圖集、單人及八人戰鬥。後續文件提交不更動遊戲版本。
公開 WebKit 320×568 首次戰敗實收 6 枚，回首頁、重載及重匯結算前單局均未重發。另用隔離測試錢包核對節點、複製、收益能力、爆牌待決重載及兩種結算。iPhone 真機未測。

## 2027-01-02 · 0.9.0 英雄永痕測試版
- 從 639caf2、線上 V1 0d83b6e 接續。程式入口 src/main.ts，核心 src/core/eternal.ts、squad.ts、run.ts、build.ts、battle.ts。圖示與連線在 eternal-ui.ts，戰鬥演出在 stage.ts，音效在 sound.ts。保留 V1 卡片、既有永遠提升召喚等級的首領碎片、布陣、510 遊俠射程及原內容。未製作地圖永痕。
- 原錢包 ID 0～14 保留，追加 15～29，永久解鎖費用 990。從首頁永痕下半部長按進入，買後下一局套用。指定招募在下注左上；重抽在新加入後的戰場按鈕或英雄詳情；承襲分配與傳詞綴在預覽；改職與戰術在編隊養成。後續技能分支索引保留。原首領培養與新贈級取高，上限 3，贈送 XP 不回收。
- 試玩子路徑 /hero-v2/ 以 hero-v2: 前綴隔離同源 localStorage，首次單向初始化 V1 資料。之後兩邊不互寫，測試資料不得合回 V1。既有 trace 缺 squad 時補安全預設，首次保存保留 -before-heroes 備份。測試導入由隔離 Playwright 執行，不提供透過網址調整餘額或匯入外部存檔的入口。
- 指令及結果見 docs/ACCEPTANCE.md。後續留意等級起點的收益、候補與素材的取捨、iPhone 真機手感與耗電。尚未替換主要網頁。真機和主觀美術仍需用戶確認。

[英雄永痕試玩](https://lucypigr.github.io/21-RPG/hero-v2/) · [程式 4757893](https://github.com/Lucypigr/21-RPG/commit/4757893)（feat/fatecards-act1） · [發布 7f7f8f9](https://github.com/Lucypigr/21-RPG/commit/7f7f8f9) · [Pages 53248177263](https://github.com/Lucypigr/21-RPG/actions/runs/53248177263) 成功。公開子目錄 55 個檔案逐一比對相符。WebKit 公開版完成單人及八人戰鬥檢查，320×568 隔離樣本通過購買、招募、重抽、改職、承襲、戰術與結算，390×844 驗證舊局單向帶入、備份及重新開啟正式站。試玩進度不回寫。正式首頁仍為 0d83b6e，main 仍為 574b060。後續文件提交不變更遊戲版本。iPhone 真機與主觀手感待驗。

## 2027-01-02 · 0.10.0 地圖永痕預覽
從 feat/fatecards-act1 2668120 與 V2 4757893 接續。入口首頁永痕往上滑過英雄節點，長按地圖符號。解鎖後新冒險套用。第三境首領勝利後選能力，路線遺物可回顧。選旅伴可切夜行，五境岔路備戰可展開挑戰，事件挑戰占用當站選項。
src/core/map-nodes.ts 定義費用及前置，atlas.ts 管理技能、抽選及檢核，voyage.ts 站點與交易，run.ts 牌局，battle.ts 波次及真實戰果，eternal.ts 結算。src/roads.ts、eternal-ui.ts、main.ts、stage.ts、sound.ts 負責介面、動畫及聲音。保留舊 ID；未建傳奇池內容。
/map-v3/ 第一次開啟使用同瀏覽器的 V2 錢包及冒險；無 V2 錢包時由正式站帶入。只初始化一次，未完成交易會中止複製。map-v3: 前綴隔離，舊 trace 首次寫入有 -before-map 備份。不可把試玩資料合回正式站。測試與限制見 docs/ACCEPTANCE.md。保留原站，後續由使用者確認手感、iPhone 效能及正式推廣決定。

[試玩站](https://lucypigr.github.io/21-RPG/map-v3/) · [程式 b745c15](https://github.com/Lucypigr/21-RPG/commit/b745c15741b912846b0405c4ba71930a6b467bf5)（feat/fatecards-act1） · [發布 647f211](https://github.com/Lucypigr/21-RPG/commit/647f211) · [Actions 53250562276](https://github.com/Lucypigr/21-RPG/actions/runs/53250562276) 成功。55 個檔案一致，公開 WebKit 驗證存檔隔離、購買、重抽、雙選、五種遭遇、雙波、毒霧、強襲與王影。正式站 0d83b6e、英雄試玩 4757893、main 574b060 保留。後續驗收工具及文件未改動部署。
Chromium 33 站新局通關。八人 390×844 同場 V2→V3 的 P95，Chromium 三輪中位 16.7→16.7 ms、WebKit 七輪 20→19 ms。六人 WebKit 載入多 44 ms、P95 多 1 ms，真機待驗。初次 Chromium 八人開戰波動，追加 12 組輸入後中位數兩版均約 40 ms。詳見 docs/ACCEPTANCE.md。

## 2027-01-02 · v0.11.0 二轉
- 接續 04ca36b，開發分支 feat/fatecards-act1。獨立 classes-50/，?trial=masters 為不存檔的輪替隊伍。完整冒險從編隊養成進入，選擇路線後需再點確認。可由旅團圖鑑查看能力。
- src/core/mastery.ts 是二轉表，Hero.k 與既有職業圖層不變。master 或 escort 寫入選擇，squad.ts 管重置和離隊，battle.ts 在 20 Hz 模擬執行，stage.ts 和 master-fx.ts 使用真實事件。tools/master-art.mjs 重製圖集。不可將 id 100～129 傳給舊的角色索引。
- classes-50: 首次複製可用的 map-v3:、hero-v2: 或根站存檔，後續僅寫入本前綴。交易未完成不複製。首次跨越舊上限時保存 -before-mastery。禁止將測試資料寫回原站。維持 main、根站、/map-v3/、/hero-v2/ 不動。
- 重驗見 docs/ACCEPTANCE.md。200 項通過，普通旋風劍士八人遠征完成。待 iPhone 觸控、持續效能和主觀美術試玩。傳說解鎖池另案，不含在本版。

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
