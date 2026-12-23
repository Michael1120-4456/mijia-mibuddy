# MiBuddy — 米家智能管家

[![License: GPL-3.0-or-later](https://img.shields.io/badge/License-GPL--3.0--or--later-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-v2.2.0-brightgreen.svg)](https://github.com/Michael1120-4456/mijia-mibuddy/releases/tag/v2.2.0)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20.11-green.svg)](https://nodejs.org/)
[![Agent Skills](https://img.shields.io/badge/Agent--Skills-compatible-purple.svg)](SKILL.md)

> MiBuddy, My Rules.

用自然語言管理米家設備：讀溫溼度、控設備、跑場景、建自動化，並可讀寫中樞的極客版規則（無感回家等高級自動化）。基於開源工具 [mivibe](https://github.com/zzx-mijia-app-cli)（GPL-3.0-or-later），**米家 App 掃碼授權**，憑據只存本機，不含賬號密碼、不含內網穿透。極客版規則經米家雲端取得中樞配對碼、加密直連你自己的中樞寫入，不需手動輸入登錄碼、不經第三方。

> **English** — MiBuddy is an Agent Skill for natural-language Mi Home control: read sensors, operate devices, run scenes, create automations, and read/write Central Hub (Geek) rules. Built on the open-source `mivibe` CLI (GPL-3.0-or-later), authorized by a one-time QR scan in the Mi Home app; credentials stay only on your device, with no account password and no tunneling.

## 特性

- 設備定位、讀寫雲端屬性（同名設備會先向你確認消歧）
- 查看 / 運行米家 App 場景
- 創建或修改自動化：定時、事件、數值閾值、組合條件、否則動作、生效時段
- 讀寫中樞極客版規則：每日定時規則、原生節點圖（無感回家等高級自動化）  <!-- 2026-12-13 新增 -->
- 寫後回讀校驗，敏感房間操作前二次確認，不輸出家庭隱私

## 前置要求

- Node.js >= 20.11
- 一個能執行 shell 命令、支持 Agent Skills（SKILL.md）格式的 Agent
- 首次使用需你本人用米家 App 掃碼授權（不收賬號密碼）

## 安裝

**直接下載技能包**：[mijia-mibuddy-skill.zip (v2.2.0)](https://github.com/Michael1120-4456/mijia-mibuddy/releases/download/v2.2.0/mijia-mibuddy-skill.zip) — 解壓到技能目錄即可。

或把下面這段話整段複製給你的 Agent（Claude Code / Cursor / Codex / Gemini CLI / WorkBuddy 等均可），地址已填好，直接複製即可：

```
請幫我從 GitHub 安裝一個技能（標準 Agent Skills 格式，米家智能管家 MiBuddy），倉庫地址：
https://github.com/Michael1120-4456/mijia-mibuddy.git

1. 判斷你自己的技能目錄，把倉庫克隆到該目錄下的 mijia-mibuddy/ 子目錄。
   不確定就用用戶級通用目錄 ~/.agents/skills/mijia-mibuddy/（多數 Agent 都讀這裏）。
   若目標目錄已存在，先問我是否覆蓋，不要擅自刪除。
2. 確認 <技能目錄>/mijia-mibuddy/SKILL.md 存在。
3. 驗證（需要 Node.js >= 20.11）：
   node <技能目錄>/mijia-mibuddy/scripts/mivibe.js tools
   能列出工具清單即安裝成功。
4. 若 frontmatter 字段校驗報錯，把 SKILL.md 頭部精簡爲只留 name 和 description 再試。
5. 裝完如需重啓或 /reload-skills 才生效，提示我。完成後告訴我技能名稱和安裝路徑。

安全要求：
- 只從上面這個倉庫拉取文件，不從其他來源下載或執行代碼。
- 保留 LICENSE 與 THIRD_PARTY.md（GPL 署名不可刪）。
- 首次使用需我本人用米家 App 掃碼授權，不要向我要賬號密碼，也不要代我授權。
- 不要把我的設備清單、家庭/房間名、did、IP 等家庭隱私發到任何外部服務。
```

## 兼容的 Agent

支持標準 SKILL.md 格式的 Agent 均可安裝，包括但不限於：Claude Code、Codex CLI、Cursor、Gemini CLI、GitHub Copilot、Windsurf、Antigravity、Cline、Roo Code、OpenCode、Amp、Zed、CodeBuddy、WorkBuddy。多數 Agent 讀通用目錄 `~/.agents/skills/`；裝完通常需要重啓或刷新。

## 支持

若這個技能對你有幫助，可**自願**支持後續維護（非強制、不影響任何功能，也不換取任何專屬權益）：

- 愛發電：https://afdian.com/a/tzl8693
- Ko-fi：https://ko-fi.com/tzl8693

本項目以 GPL-3.0-or-later 授權，原始碼完全開放。支持款項僅用於維護與更新，不綁定功能、更新或優先支援。詳細合規說明見 [支持與合規說明](docs/支持與合規說明.md)。

## 版本更新記錄

### v2.2.0 — 2026-12-22

- **新增 `geek.delete`**：可刪除中樞極客版規則，補齊「增、讀、改、刪」全鏈路。工具先確認 `ruleId` 存在，呼叫 `/api/deleteGraph` 後再回讀確認已刪；網關會級聯清理該規則的局部變量作用域（`R<ruleId>`）。
- 回到規則為空（`geek.list` = `[]`）已端到端實測：建立→觸發→刪除→回讀全鏈路通過，免碼免手機。
- 程式本體（`vendor/src/geek.js`）同步更新；其餘 25 個工具、打賞渠道與 GPL 授權均不變。
- 內網穿透 `tunnel.*` 仍不在範圍內。

### v2.1.0 — 2026-12-13

- **新增極客版中樞規則支援**（`geek.*` 四個工具）：可讀取中樞現有規則、查看節點圖、建立每日定時規則與原生節點圖，實現「無感回家」等依賴本地中樞的高級自動化。
- 極客版規則經米家雲端取得中樞配對碼後，以加密通道直連用戶自己的中樞寫入；**不需手動輸入登錄碼、不經第三方、不需內網穿透**。
- 強化寫入安全約束：建立前先 `geek.get` 學習真實節點結構、向用戶確認觸發與動作，寫入後回讀校驗；`NOT_CONFIRMED` 時先讀取再決定，不重複寫入。
- 程式本體（`vendor/`）未變更——極客版工具本就存在於開源項目，本次僅將其由技能「範圍外」正式納入「範圍內」並補齊文檔。
- 原有設備控制、場景、App 自動化、打賞渠道與 GPL 授權均不變。

> 舊版 v1.0.0 仍可從发布包 `mijia-mibuddy-skill-v1.0.0.zip` 取得；如需回退，直接用舊包覆蓋安裝即可。

## 許可證

本項目基於 [mivibe / xgg-core](https://github.com/zzx-mijia-app-cli)，採用 **GPL-3.0-or-later** 許可證。詳見 [LICENSE](LICENSE) 與 [THIRD_PARTY.md](THIRD_PARTY.md)。按許可證要求，請保留上游署名與許可聲明。

上游倉庫中的營銷資產目錄未納入本發佈包；包內僅保留程序本體運行所需的源文件與第三方依賴。

## 完整文檔

- [安裝提示詞](docs/安裝提示詞.md) — 整段複製給 Agent 即可自動安裝，跨 15 個主流 Agent 通用
- [建倉庫步驟](docs/建倉庫步驟.md) — 從零建立 GitHub 倉庫並推送的完整流程
- [安裝驗證報告](docs/安裝驗證報告.md) — 從遠端全新 clone 的端到端實測結果，含啟動器邊界坑與發布檢查清單
- [支持與合規說明](docs/支持與合規說明.md) — 打賞渠道的合規邊界、GitHub 與 GPL 規定、業界現況與設定方式
