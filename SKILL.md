---
name: mijia-mibuddy
slug: mijia-mibuddy-tzl
displayName: MiBuddy 米家智能管家
display_name: 米家智能管家
display_name_zh: 米家智能管家
display_name_en: MiBuddy Smart Home
description: 通過技能包內置的 mivibe 工具，在米家 App 掃碼授權後，用自然語言管理米家設備、讀寫雲端屬性、查看與運行米家 App 場景、創建或修改米家自動化（定時、事件、數值閾值、組合條件、否則動作、生效時段），以及讀寫米家中樞的極客版規則（本地規則、無感回家等高級自動化）。當用戶提出“控制或查詢米家設備、修改設備屬性、查看或運行米家場景、創建米家自動化、管理極客版中樞規則”類需求時使用本技能。不處理內網穿透。
description_zh: 內置開源工具 mivibe，米家 App 掃碼授權後，用中文對話控制全屋設備、讀溫溼度、運行場景、創建定時與條件自動化，並可讀寫中樞極客版規則。憑據只存本機，不帶賬號密碼，不含內網穿透。
description_en: Bundles the open-source mivibe tool. After a one-time QR login with the Mi Home app, control devices, read sensors, run scenes, create automations and manage Central Hub (Geek) rules in natural language. Credentials stay on device; no account password, no tunneling.
summary: 內置開源工具 mivibe，米家 App 掃碼授權後用中文對話控制全屋設備、讀溫溼度、運行場景、創建定時與條件自動化，並可讀寫中樞極客版規則。憑據只存本機，不帶賬號密碼，不含內網穿透。
version: 2.2.0
license: GPL-3.0-or-later
author: MiBuddy
agent_created: true
---

<!-- v2.2.0 / 2026-12-22：新增 geek.delete（極客版規則刪除，前後回讀確認+級聯清理）；v2.1.0 已納入 geek.list/get/create/graph.create；內網穿透仍不涵蓋。 -->

# 米家智能管家（MiBuddy）

## 概覽

把自然語言需求翻譯成對技能包內置 mivibe CLI 的調用，完成米家設備控制、屬性讀寫、場景運行、自動化創建，以及米家中樞極客版規則的讀寫。設備與場景操作走米家雲端；極客版規則透過米家雲端取得中樞配對碼後，以加密通道直連用戶自己的中樞網關寫入，不經任何第三方。需要用戶本人用米家 App 掃碼授權一次；會話憑據只存本機。

## 環境與前提

- 本技能自帶程序本體：啓動器 `scripts/mivibe.js`、CLI `vendor/bin/mivibe.js`、依賴 `vendor/node_modules/`。**無需克隆倉庫、無需 npm ci**。
- 需要 Node.js >= 20.11（建議 22+）。若 `node` 不可用，先引導用戶安裝 Node.js。
- 定位技能目錄：本 SKILL.md 所在的文件夾（安裝後由運行時給出絕對路徑，記作 `SKILL_DIR`）。下文所有命令用 `node "<SKILL_DIR>/scripts/mivibe.js" <子命令>` 執行；啓動器會自動定位同包內的 CLI，與當前工作目錄無關。
- 登錄狀態：`node "<SKILL_DIR>/scripts/mivibe.js" status`。若提示未授權，停止操作並引導用戶本人執行 `login`，把返回的二維碼圖片或本機預覽鏈接交給用戶，用手機米家 App 掃碼確認。**絕不代替用戶完成授權，不索取賬號密碼。**

## 調用約定

- `node "<SKILL_DIR>/scripts/mivibe.js" tools` 列出全部工具；`tools <名稱>` 查看該工具的 JSON Schema。參數不確定時先查 schema，不要憑記憶猜工具名或字段。
- `node "<SKILL_DIR>/scripts/mivibe.js" call <名稱> '<JSON>'` 執行工具；JSON 較長或含引號時用 `call <名稱> -` 從標準輸入傳入。
- 優先解析返回的 JSON，不要依賴給人看的表格輸出。工具名中的點號是層級分隔，如 `device.list`、`automation.create`。

## 工作流決策

| 用戶意圖 | 工具鏈 |
| --- | --- |
| 列出家庭 | `home.list` |
| 找設備 | `device.list`（按家庭、房間定位） |
| 讀設備能力與屬性編號 | `device.spec` |
| 讀屬性或狀態 | `device.get` |
| 改屬性、開關設備 | `device.set` |
| 觸發設備動作 | `device.action` |
| 設備改名 | `device.rename` |
| 列出場景 | `scene.list` |
| 讀取場景/自動化規則 | `scene.get` |
| 運行手動場景 | `scene.run` |
| 創建手動場景 | `scene.cards` → `scene.create` |
| 創建自動化 | `scene.cards` → `automation.create` |
<!-- 2026-12-13 新增以下 4 行：極客版規則工具鏈 -->
| 列出中樞極客版規則 | `device.list`（找中樞 `gatewayDid`）→ `geek.list` |
| 讀取某條極客版規則 | `geek.get` |
| 建每日定時中樞規則 | `device.spec` → `geek.create` |
| 建自訂中樞規則圖（如無感回家） | `geek.get`（學節點結構）→ `geek.graph.create` |
| 刪除中樞極客版規則 | `geek.list`（確認 ruleId）→ `geek.delete` |

## 設備控制流程

1. **定位**：用 `home.list`、`device.list` 找到目標家庭、房間和設備。用戶只說“客廳的燈”時，先列出候選，按房間消除歧義。
2. **查能力**：用 `device.spec` 讀取該設備支持的服務、屬性、動作編號、取值範圍和權限，**不要憑型號猜屬性名或編號**。
3. **讀寫**：讀用 `device.get`，寫用 `device.set`，觸發動作用 `device.action`，改名用 `device.rename`。參數以 `tools <名稱>` 的 schema 爲準。
4. **回讀確認**：寫操作真實作用於物理設備，寫完回讀一次，把舊值到新值如實報告給用戶。

**歧義處理**：發現同名設備（多盞燈、多個插座）時，把候選清單呈現給用戶選擇，絕不替用戶猜一個去操作。

**副作用確認**：涉及臥室、夜燈、孩子房間、深夜時段的操作，動手前先確認一次。不要爲驗證成功反覆開關設備。

## 場景與自動化流程

1. **查卡片**：用 `scene.cards` 讀取目標設備支持的動作卡片、觸發卡片和狀態條件卡片，取真實的 `did` 與 `cardId`。
2. **創建/運行**：手動場景用 `scene.create`，運行用 `scene.run`；自動化用 `automation.create`，支持定時、事件、數值閾值、組合條件、否則動作與生效時段。
3. **示例映射**：“每天晚上十點關閉書房風扇” → 按房間定位風扇 → `scene.cards` 取關閉動作 → `automation.create`，定時觸發參數形如 `{"type":"daily","at":"22:00"}`。
4. **回讀確認**：創建後讀回規則或場景，避免寫入結果未知導致重複創建。

## 極客版中樞規則流程  <!-- 2026-12-13 新增 -->

極客版（米家自動化極客版）是跑在用戶自己中樞網關上的本地規則平台，可做「無感回家」等依赖本地中樞的高級自動化。工具經米家雲端自動取得中樞配對碼並用加密通道握手，**無需用戶手動輸入極客版登錄碼，也不經任何第三方、不需內網穿透**。四個工具都需要 `homeId` 與 `gatewayDid`。

1. **定位中樞**：用 `home.list` → `device.list` 找到中樞網關，取其 `did` 作為 `gatewayDid`（工具會校驗它確實是線上中樞，不能手寫猜測）。
2. **先讀再寫**：用 `geek.list` 列出現有規則、`geek.get` 讀取整條規則的節點圖。建立新規則前**務必先 `geek.get` 讀一條同類型的現有規則，學習真實的節點結構**，不要凭空捏造 node。
3. **建立**：
   - 簡單每日定時規則用 `geek.create`（給 `name`、`at` 24 小時制、`actions`，動作是要寫入的設備屬性 `did`/`siid`/`piid`/`value`）。
   - 複雜規則（多觸發、條件、變數）用 `geek.graph.create`，先按 `geek.get` 的結構拼好 `graph`。id 必須是全新的英數字，工具會做嚴格 schema 校驗與 lint。
4. **回讀確認**：寫入後用 `geek.list`／`geek.get` 回讀，確認規則存在、啟用狀態與內容正確。刪除用 `geek.delete`（必填 `homeId`/`gatewayDid`/`ruleId`），工具先確認規則存在、呼叫 `/api/deleteGraph` 後再回讀確認已刪；網關會同時清理該規則的局部變量作用域。工具本身在 `setGraph` 後會做一次 readback 校驗，回執 `status: confirmed` 才算成功；若返回 `NOT_CONFIRMED`，先 `geek.get` 檢查，**不要重複寫入**。

**與 App 自動化的區別**：App 自動化（`automation.create`）走米家雲端、用觸發卡與條件卡；極客版規則（`geek.*`）寫在中樞本地、用節點圖，能力更強但更複雜，修改前更要谨慎。

## 邊界與安全紅線  <!-- 2026-12-13：極客版由範圍外改為範圍內；內網穿透仍排除 -->

- 設備清單、家庭或房間名、`did`、型號、IP 屬於家庭隱私，不輸出到對話，更不上傳外部服務。描述時用“客廳的燈”這類說法即可。
- 授權必須由用戶本人掃碼完成，本技能不代勞、不碰賬號密碼。
- 內網穿透（`tunnel.*`）不在本技能範圍；用戶提出時說明當前技能不覆蓋，不要嘗試。極客版中樞規則（`geek.*`）已納入範圍。
- 極客版規則寫在用戶自己的中樞網關上、真實生效且可能斷網執行；`gatewayDid` 必須從 `device.list` 取得，建立前先 `geek.get` 學節點結構，向用戶確認觸發條件與動作，建立後回讀。绝不凭空捏造 node 或重複寫入。
- 寫入結果不明的回執（含 `NOT_CONFIRMED`），先讀取場景、規則或設備狀態再決定，避免重複寫入。
- 自動化與極客版規則都是真實生效的規則，創建前確認觸發條件與動作，創建後回讀。

## 來源與許可

程序本體來自開源項目 `ZZX-Cui/zzx-mijia-app-cli`（mivibe，GPL-3.0-or-later），底層協議來自 `@eyaeya/xgg-core`（GPL-3.0-or-later）。完整許可證見 `vendor/LICENSE`，第三方依賴與致謝見 `vendor/THIRD_PARTY.md`。本技能爲非官方逆向工具，僅用於用戶自有設備；小米接口變更可能導致失效。

## 參考

- `references/tools.md`：可用工具清單、參數要點與示例。
