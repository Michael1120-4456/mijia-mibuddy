# mivibe 工具參考

所有工具通過技能包啓動器調用：`node "<SKILL_DIR>/scripts/mivibe.js" call <工具名> '<JSON>'`，其中 `SKILL_DIR` 爲本技能目錄（含 SKILL.md 的文件夾，安裝後由運行時給出）。啓動器自動定位同包內的 CLI，與當前工作目錄無關，無需 npm ci。JSON 較長時用 `call <工具名> -` 從標準輸入傳入。參數不確定時用 `node "<SKILL_DIR>/scripts/mivibe.js" tools <工具名>` 取最新 schema。

下列爲本 Skill 範圍內的工具。極客版中樞規則 `geek.*` **已納入範圍**；內網穿透 `tunnel.*` 不在範圍內。  <!-- 2026-12-13 修正：原為「geek.* 不在範圍」 -->

## 賬號與授權

- `account.status` — 無參數。返回 `{"authenticated": true/false}`。
- `account.login.start` — 無參數。生成米家 App 授權二維碼；已登錄時直接返回狀態。客戶端不顯示圖片時返回本機瀏覽器預覽鏈接。
- `account.login.finish` — `waitMs`（整數 1–60000，默認 20000）。用戶掃碼後查詢授權結果，仍在等待可再次調用。
- `account.logout` — 無參數。清除本地米家會話。

## 家庭與設備

- `home.list` — 無參數。返回可訪問的家庭與房間，取 `homeId`。
- `device.list` — 必填 `homeId`（純數字字符串）。返回該家庭設備，含 `did`、`名稱`、`型號`、`房間`，用於定位目標設備。
- `device.spec` — 必填 `homeId`、`did`（字符串）。返回該設備的 MIoT 服務、屬性、動作編號（`siid`/`piid`/`aiid`）、取值範圍、讀寫權限與參數。**寫操作前必查，不要猜編號。**
- `device.get` — 必填 `homeId`、`did`、`siid`（整數≥1）、`piid`（整數≥1）；可選 `source`：`auto` / `device`（實時值）/ `cache`（雲緩存）。讀離線設備時用 `cache` 並標註可能是舊值。
- `device.set` — 必填 `homeId`、`did`、`siid`、`piid`、`value`（布爾/數字/字符串，按 spec 規定的類型）。寫入屬性。
- `device.action` — 必填 `homeId`、`did`、`siid`、`aiid`；可選 `inputs`（按 spec 順序的參數值數組）。調用設備動作。
- `device.rename` — 必填 `homeId`、`did`、`name`（1–64 字符）。改米家 App 中的設備名，並從家庭清單讀回。

## 場景與自動化

- `scene.list` — 必填 `homeId`。列出該家庭的手動場景、自動化和語音場景，取 `sceneId`。
- `scene.get` — 必填 `homeId`、`sceneId`。讀取場景名稱、啓用狀態、觸發器、條件、動作與生效時間。
- `scene.cards` — 必填 `homeId`、`did`。返回該設備可用的觸發卡、狀態條件卡、動作卡及創建規則所需的 `cardId`。
- `scene.create` — 必填 `homeId`、`name`（≤100）、`actions`（1–64 項）；可選 `timeZone`（默認 `Asia/Shanghai`）。
  - 動作項二選一：① 設備動作 `{did, cardId, value?, inputs?, delaySeconds?}`；② 引用手動場景 `{sceneId, delaySeconds?}`。
  - `inputs` 爲 `scene.cards` 返回參數的按順序取值，固定參數由卡片提供；`delaySeconds` 爲相對場景開始的秒數。
- `scene.run` — 必填 `homeId`、`sceneId`。按 ID 運行手動場景。
- `automation.create` — 必填 `homeId`、`name`（≤100）、`actions`、`trigger`。
  - `trigger`：單個或數組（1–64）。每項二選一：
    - 定時 `{type:"daily", at:"HH:MM"}`（`HH:MM` 爲 24 小時制，如 `22:00`）
    - 設備卡 `{type:"device", did, cardId, value?}`
  - 任一觸發器發生時評估條件。
  - `conditions`（可選，1–64 項）：`{did, cardId, value?, durationSeconds?}`，`value` 可爲數字或 `[下限, 上限]` 二元數組（區間）。
  - `conditionMode`：`all`（默認）或 `any`。
  - `elseActions`（可選，1–64 項）：結構與 `actions` 相同，條件不滿足時執行。
  - `activeWindow`（可選）：`{from:"HH:MM", to:"HH:MM", weekdays:[0-6]}`，`0` 爲星期日，`1` 爲星期一。
  - `actions` 項結構同 `scene.create`。

## 極客版中樞規則（本地中樞）  <!-- 2026-12-13 新增 -->

極客版規則跑在用戶自己的中樞網關上，可做本地自動化與高級場景（如無感回家）。五個工具都需要 `homeId` 與 `gatewayDid`（中樞網關的 `did`，用 `device.list` 取得，工具會校驗它是在線中樞，不可手寫猜測）。連接由米家雲端自動取得中樞配對碼、加密握手，**不需用戶手動輸入極客版登錄碼，也不經第三方、不需內網穿透**。

- `geek.list` — 必填 `homeId`、`gatewayDid`。列出該家庭配對中樞上的規則，返回 `ruleId`、`name`、`enabled`。
- `geek.get` — 必填 `homeId`、`gatewayDid`、`ruleId`（英數字 1–64）。讀取規則的完整節點圖（`nodes`）與配置（`cfg`），可作為建立新規則的節點模板。
- `geek.create` — 必填 `homeId`、`gatewayDid`、`name`（≤100）、`at`（`HH:MM` 24 小時制，中樞本地時間）、`actions`（1–64 項）。建立每日定時、設備屬性輸出的中樞規則。
  - `actions` 項：`{did, siid, piid, value}`，`value` 為布爾/數字/字符串，須為該設備的可寫屬性（先用 `device.spec` 查證）。
  - 返回 `{"ruleId","name","status":"confirmed"}`；若 `NOT_CONFIRMED`，先 `geek.get` 檢查，**不要重複寫入**。
- `geek.graph.create` — 必填 `homeId`、`gatewayDid`、`graph`。建立原生中樞節點圖（適合多觸發/條件/變數的複雜規則）。
  - `graph`: `{id（英數字 1–64，須全新）, cfg（物件）, nodes（1–512 項，物件）}`。
  - **先 `geek.get` 讀一條現有同類規則學節點結構**，再拼 `graph`；工具會做嚴格 schema 校驗、lint 與圖驗證，不可用凭空構造的 node 碰運氣。
- `geek.delete` — 必填 `homeId`、`gatewayDid`、`ruleId`（英數字 1–64）。刪除中樞上的一條極客版規則。
  - 刪除前先 `geek.list` 或 `geek.get` 確認 `ruleId`；工具內部會先確認規則存在，呼叫 `/api/deleteGraph` 後再回讀確認已刪，返回 `{"ruleId","status":"deleted","confirmed":true}`。
  - 網關會級聯清理該規則的局部變量作用域（`R<ruleId>`）；若規則不存在返回 `NOT_FOUND`，刪除後仍在返回 `NOT_CONFIRMED`（此時先 `geek.list` 檢查，不要重複刪除）。
  - 免碼：與其他 geek 工具一樣，由米家雲端自動取配對碼完成握手，不需用戶手動輸入登錄碼。

## 常見映射示例

- “把書房風扇調到二檔” → `home.list` → `device.list` 定位風扇 → `device.spec` 查二檔對應屬性/取值 → `device.set`。
- “運行晚安場景” → `home.list` → `scene.list` 找 `sceneId` → `scene.run`。
- “溫度超過 28 度時打開書房風扇” → `home.list` → `device.list` 找風扇和溫度傳感器 `did` → `scene.cards` 取溫度條件卡與開啓動作卡的 `cardId` → `automation.create`，`trigger` 用設備溫度卡、`conditions` 用溫度閾值卡 `value: 28` 或區間。
- “每天 22:00 關閉書房風扇” → `scene.cards` 取關閉動作卡 → `automation.create`，`trigger` 用 `{"type":"daily","at":"22:00"}`。
<!-- 2026-12-13 新增以下 2 例 -->
- “每天 7:30 在中樞上定時開窗簾” → `home.list` → `device.list` 找中樞取 `gatewayDid`、找窗簾取 `did` → `device.spec` 查可寫屬性 → `geek.create`，`at:"07:30"`、`actions` 用窗簾的 `did/siid/piid/value`。
- “做一個無感回家規則” → `geek.list` 看有無現成規則 → `geek.get` 讀一條學節點結構 → 按實際設備拼 `graph` → `geek.graph.create` → 回讀確認。

## 注意事項

- `did`、`homeId`、`gatewayDid` 都從工具返回中取，不要手寫或猜測。
- 同名設備用房間或家庭消除歧義，拿不準先問用戶。
- 寫完回讀確認，避免重複寫入；寫入結果不明的回執（含 `NOT_CONFIRMED`）先讀狀態。
- 極客版規則寫在中樞本地、真實生效且可能斷網執行；建立前先確認條件與動作、`geek.get` 學節點結構，建立後回讀。絕不凭空捏造 node 或重複寫入。
- 內網穿透 `tunnel.*` 不在範圍內，用戶提出時說明不覆蓋。
