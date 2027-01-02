# 命牌工程指南

- 僅在 Lucypigr/21-RPG 的工作分支進行開發。保留 README、GDD 原文和他人變更。公開推送、發布、變更 main 須另有授權。
- 先讀 HANDOFF.md、GDD.md 第 4、10、16、19 章與當期目標。第一階段限定低語森林短流程，後續章節另案。
- Node 24，npm ci。Phaser 3.90.0、Vite 6.4.3、TS 5.7.3。純 TS 規則放 src/core，禁止依賴 DOM、Phaser、真實時間或 Math.random。戰鬥固定 20 Hz，渲染只能消費事件。
- npm run check、npm test、npm run build。npx playwright install chromium webkit 後，啟動 npm run preview，另開終端依 docs/ACCEPTANCE.md 執行。WebKit 需要對應的系統依賴。
- 可再散布來源在 assets。修改圖集須核對 tools/atlas.mjs、透明邊緣、腳底位置及實際戰鬥。更新 ASSET_CREDITS.md。
- 更動存檔先建立舊版樣本、遷移和回歸案例。保留損壞檔。每階段更新 docs/DEVLOG.md、HANDOFF.md 及驗收紀錄。

## 0.4 起的永久美術限制

- 禁用所有生成式 AI 圖片及其衍生品。禁止 ImageGen、PixelLab、生成補圖或沿用歷史 AI 圖集。後續每個 Goal 都要遵循 docs/ART.md 及 ASSET_CREDITS.md，同步維護 GDD 的設計與品質要求。
- 使用人類創作、授權清楚且可部署的遊戲素材。逐件查非生成式聲明及公開 GitHub 的再散布條件。原始動物包僅限工作區外使用，重製按 docs/ART.md 設定 FOREST_ANIMALS。不可用未驗證圖替代。
- 更新後建置並執行 node tools/art-check.mjs。以實際遊戲截圖、動態、公開站載入路徑驗收。

## 第一幕視覺修訂 0.2

- 沿用 docs/ART.md 的固定像素格、介面邊框、色盤及腳底規格。修改後執行 npm run art 並驗證圖集、角色接縫與動態。不要把高解析背景和中文字降成角色像素密度。
- 舊版實際測試存檔在 tests/saves。用 node tools/profile.mjs 比較普通雙人與六人首領；以 tools/play.mjs 重跑實際流程。錄影開銷和無錄影測量分列。
- 不混用外部介面包。保留素材作者條款、來源與取得日期，禁止把 tiopalada 的素材提供給生成工具。

## 第一幕 0.3

- 以 docs/ART.md 的當前規格為準。只有主要決策使用金色邊框，保持停牌和抽牌位置固定。檢查 tools/decision.mjs 的 320 寬 20 點牌局。
- 在預覽伺服器執行 node tools/duel.mjs，檢視 1× 單人及滿編戰鬥。tools/profile.mjs 另用正常新局及兩份舊存檔，避免與錄影同時執行。

## G02–G05 永久品質規範（優先於舊版交接及候選清單）

每一階段都必須在完成玩法時，同步完善相關角色和場景美術、介面、動態、操作與音畫回饋，也要處理當時最影響玩家體驗的既有視覺缺陷。G04 及後段繼續全局精修，不將其他階段的美術工作全部延後，也不以未達商業成品品質作為阻擋合理開發的理由。保留玩家對風格和操作的主觀驗收。

禁止生成式 AI 圖像及所有衍生圖，包括生成補幀、重繪、濾鏡加工與歷史圖片。使用來源可追溯、條款允許公開專案與網頁發行的人類創作素材和一般程式繪圖。先實作能玩的代表場景，驗證動畫原點、互動與授權，再批次套用與回歸。未驗證的來源不得進入正式版。持續維護 ASSET_CREDITS.md、docs/ART.md 與同場景實測證據。

## G02 主介面與自由佈陣（取代歷史排位、分頁規格）

手機直向共用戰場。戰前、戰後在下方操作命牌，保留風險、品質、入場及候補回饋。隊伍、英雄、裝備與命魂承襲用浮層。戰中同一構圖只顯示自動演出、狀態、暫停和速度。維持初始六人、依序擴至七／八人。slots 僅管理名單與容量，禁止從索引推斷位置或特性。src/core/field.ts 管理合法座標與最小間距。拖曳與點選均經鎖定寫入，保留候補、換位、舊檔、重播和 20 Hz 戰鬥。用 tools/field.mjs、tools/play.mjs 和舊存檔驗證。
代理可自主決定實作順序、技術、AI、介面和素材細節。保持零額外費用、禁生成式 AI 圖片、每段同步提升畫面與手機操作，不另增開發階段。

## G02 職業進階 0.6.1

保留原英雄 k 與實例 id。src/core/career.ts 管理三名起始、逐站解鎖與同系三路。不得把進階職業重新混入一般召喚池，也不能以品質限制轉職。遷移須保留舊候選、低等進階英雄、path 及承襲紀錄。以 tests/career.test.ts、node tools/career.mjs 與 node_modules/.bin/vite-node tools/career-matrix.ts 核對。每個 Goal 均需同步提升相關美術並比較同場景效能，手機模擬與真機分列。不得進入未授權里程碑。

## G02 0.6.2 · 後續 Goal 的驗收

保持額外費用為零、禁用生成圖及衍生品。每個 Goal 交付功能時同步改進實際使用畫面，保留同場景前後對照及手機操作證據。沿用 src/expedition.css、src/preferences.ts 和 src/sound.ts，禁止將個人偏好寫入 Run 或影響可重播戰鬥。動效與強閃必須能關閉。新增互動要測小螢幕、安全區、鍵鼠、觸控、橫向與返回。tools/gallery.mjs 查畫面，tools/feedback.mjs 查設定／路線／重試，tools/pace.mjs 在無錄影及無其他高負載工作下分開測速。記錄裝置與限制，瀏覽器模擬不能代替真機。

## G02 0.6.4 金幣命牌
新增結算方式需走 src/core/run.ts 的單次下注與結算，機率顯示共用 chances。禁止恢復召喚券、補給商店、裂隙石或可兌現交易。測試包含 tests/wagers.test.ts、tools/wager-ui.mjs 與 tools/wagers.ts。每次調整金額需核對多手底注、實戰與重播、零金續戰及舊檔已付手牌。

## G02 0.6.5 英雄資訊驗收
修改戰鬥、承襲、命契或裝備時，同步校對玩家文字與觸發條件。保留 skills 的「名稱 · 效果」分隔，戰場事件只取名稱。英雄主頁直接列普攻、技能和所有特性，沒有的命契不佔位。品質要同時有文字與顏色。用 npm test 和 node tools/readability.mjs chromium 390、node tools/readability.mjs webkit 320 核對全部英雄，再以 tools/feedback.mjs chromium 實際確認轉職。持續更新同場景比較與美術驗收。

## G02 0.6.6 · 永久介面規範
後續每個 Goal 保留 Dark Ages 雕花面板、炭黑底、古銅框、低飽和藍色主按鈕、羊皮紙牌面與文字品質標記。使用現有共用元件並同步精進美術。避免以漸層模擬原畫、退回原型控制項或新增生成式圖片。以 ASSET_CREDITS.md 所列授權為準，禁止提交 Dark Ages 圖集、原包、獨立裁片或本機樣式。首次 npm run dev / build 使用 Python 3 取得作者的免費依賴，也可在專案外提供 DARK_AGES_PNG。變更後驗證 npm run check、npm test、npm run build、node tools/art-check.mjs 及手機觸控。tools/gallery.mjs 留同場景對照，tools/court-check.mjs 比較兩個靜態站的版面、載入與記憶體，tools/pace.mjs 單獨量測。保留真機與玩家視覺驗收欄位。

## G03 0.7.0 五境遠征
- 新局預設五境，原森林短途及沒有 voyage 的存檔維持原結局。分流、支付、改牌及結算走 act / finish。隨機預覽不可推進抽牌、英雄或特性亂數。圖鑑僅記發現，不發獎。
- 遠征戰保留 20 Hz、90 秒、1/2/4 倍與玩家自由佈陣。monster spec 是持久列號，勿以舊 k 推斷敵名或能力。新增列同步註冊場景、待機移動攻擊、來源雜湊及圖鑑。
- 每個 Goal 同步改進非生成式像素美術、動畫、音效、操作、UI。保留命牌原圖、逐格召喚和偏好設定。跑 tools/art-check.mjs、tools/card-check.mjs、tests/voyage.test.ts、tools/voyages.ts、tools/quest.mjs 與 tools/roads.mjs。區分帶存檔的場景測試、完整新局、無錄影效能及真機。

## 0.7.1 成長與存檔
- 沿用 growth 同筆存檔與寫入鎖。首領獎勵只在 finish 有效勝利結算，重播不可寫入。購買驗證下一階及累計成本，換局帶入副本。新英雄統一走 create。承襲與傳契資格用 earnedXP。舊存檔不得重抽詞綴或收回已選路線。
- 變動前檢查 tests/growth.test.ts，回歸 tools/growth-ui.mjs、tools/affix-audit.ts、tools/voyages.ts、tools/quest.mjs 及配對幀時間。保留目前像素圖集、品質色及讀取舊版路徑。

## 0.7.2 自由布陣
- 只有上陣者參與佔位。新英雄上陣用 freeSpawn 解決提示點衝突，不准因空欄而拒絕玩家落點。0.7.4 起布陣與戰鬥共用正方形戰鬥空間及 core/field 的 axis、radius、combatDistance，射程由 attackRange 提供。不得加入僅供顯示的角色推移或雷達。
- 回歸 tests/field.test.ts、tests/range.test.ts、tools/field.mjs、tools/free-field.mjs chromium 與 webkit。要覆蓋點選不換位、拖放換位、取消、留選、重開、空欄、新增成員與戰鬥判定。WebKit 點「完成」後不得穿透至編隊。

## 0.8.0 永痕
- 永痕錢包和冒險分開，沿用 exclusive、雙版本比對及交易恢復。只在真正終局 finish 成功時 claim。禁止從冒險存檔導入錢包或未消耗資格。首局不展示永痕。新內容繼續改進非 AI 美術和手機操作，不預建英雄或地圖永痕頁。
- 規則回歸 tests/eternal.test.ts、ECONOMY=1 node_modules/.bin/vite-node tools/voyages.ts 12。另跑 tools/eternal-earn.mjs 及 tools/eternal-ui.mjs，參數為引擎及含尾斜線的網址，隔離測試資料與正常遊玩。

## 0.9.0 永痕 V2
- 節點 ID 15～29 追加至原 nodes，圖示 30 是碎片。維持同一錢包、每局技能快照、次數及交易鎖。不得以重載重抽，贈送 XP 不可承襲。戰鬥只使用獨立快照，真正結算時才消耗戰術次數。保留所有既有美術、射程與驗收原則。
- /hero-v2/ 是隔離的 Pages 試玩路徑，勿將測試錢包合回正式站。測試使用獨立瀏覽器 context。先跑 tools/squad-fixtures.ts，再跑 tools/squad-ui.mjs、tools/squad-migration.mjs、tools/squad-perf.mjs，保留 V1 與舊存檔回歸。參數見 docs/ACCEPTANCE.md。

## 0.10.0 永痕 V3
- 地圖節點追加 30～47，碎片圖示 48。沿用 trace.atlas、單一錢包、交易鎖與局初技能快照，禁止用戰數、存檔讀取或額外路線觸發三境獎勵。站點亂數走 pick 的獨立鍵，兩波同一 Fight、一次 finish，裝備交換和能力選擇均走 act。維持原場次、合法素材及後續每次迭代的美術和手機驗收。
- /map-v3/ 為隔離預覽。不可將試玩存檔回寫正式入口。新增技能時同步核對 src/core/map-nodes.ts、atlas.ts、永痕圖示與存檔驗證，保留舊節點 ID 和購買順序。跑 tests/map.test.ts 與 tools/map-*.mjs，重現方式見 docs/ACCEPTANCE.md。

## 0.11.0 五系二轉
- 保持 Hero.k 對應原職系。二轉在 src/core/mastery.ts 追加不重用的 ID，更新戰鬥事件、圖集、圖鑑、說明、存檔檢核與測試。XP 上限共用 maxXP。召喚不得加入二轉。舊版路徑可讀，禁止倒退等級或重發資源。
- /classes-50/ 僅寫入獨立前綴。試玩 ?trial=masters 只使用記憶體。勿將試玩資料合回舊預覽或正式站。現有的非生成式美術要求持續適用，每個 Goal 同步驗收像素角色、演出、UI 與手機可讀性。
- Node 24 下執行 node tools/master-art.mjs 組裝，再跑建置、art-check、master-ui 及 master-trial。驗證方式見 docs/ACCEPTANCE.md。

## 0.12 極簡介面
- 每個 Goal 同步檢視遊戲美術和操作。沿用 src/pixel.ts 與 pixel.css。保留技能倍率、機率、價格、風險及文字替代。圖示不可僅用顏色區分，提示支援短按與鍵盤，長按不可觸發購買。
- /pixel-ui/ 從獨立空白存檔開始。禁止合併其他試玩區、首頁或測試資料。比較新舊版時使用相同種子與存檔副本，量幀期間停止其他瀏覽器測試。依 docs/ACCEPTANCE.md 驗證三種寬度。
