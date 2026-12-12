---
name: mijia-mibuddy
slug: mijia-mibuddy-tzl
displayName: MiBuddy 米家智能管家
display_name: 米家智能管家
display_name_zh: 米家智能管家
display_name_en: MiBuddy Smart Home
description: 通过技能包内置的 mivibe 工具，在米家 App 扫码授权后，用自然语言管理米家设备、读写云端属性、查看与运行米家 App 场景、创建或修改米家自动化（定时、事件、数值阈值、组合条件、否则动作、生效时段）。当用户提出“控制或查询米家设备、修改设备属性、查看或运行米家场景、创建米家自动化”类需求时使用本技能。不处理极客版中枢规则与内网穿透。
description_zh: 内置开源工具 mivibe，米家 App 扫码授权后，用中文对话控制全屋设备、读温湿度、运行场景、创建定时与条件自动化。凭据只存本机，不带账号密码，不含内网穿透。
description_en: Bundles the open-source mivibe tool. After a one-time QR login with the Mi Home app, control devices, read sensors, run scenes and create automations in natural language. Credentials stay on device; no account password, no tunneling.
summary: 内置开源工具 mivibe，米家 App 扫码授权后用中文对话控制全屋设备、读温湿度、运行场景、创建定时与条件自动化。凭据只存本机，不带账号密码，不含内网穿透。
version: 1.0.0
license: GPL-3.0-or-later
author: MiBuddy
agent_created: true
---

# 米家智能管家（MiBuddy）

## 概览

把自然语言需求翻译成对技能包内置 mivibe CLI 的调用，完成米家设备控制、属性读写、场景运行与自动化创建。所有操作走米家云端，需要用户本人用米家 App 扫码授权一次；会话凭据只存本机。

## 环境与前提

- 本技能自带程序本体：启动器 `scripts/mivibe.js`、CLI `vendor/bin/mivibe.js`、依赖 `vendor/node_modules/`。**无需克隆仓库、无需 npm ci**。
- 需要 Node.js >= 20.11（建议 22+）。若 `node` 不可用，先引导用户安装 Node.js。
- 定位技能目录：本 SKILL.md 所在的文件夹（安装后由运行时给出绝对路径，记作 `SKILL_DIR`）。下文所有命令用 `node "<SKILL_DIR>/scripts/mivibe.js" <子命令>` 执行；启动器会自动定位同包内的 CLI，与当前工作目录无关。
- 登录状态：`node "<SKILL_DIR>/scripts/mivibe.js" status`。若提示未授权，停止操作并引导用户本人执行 `login`，把返回的二维码图片或本机预览链接交给用户，用手机米家 App 扫码确认。**绝不代替用户完成授权，不索取账号密码。**

## 调用约定

- `node "<SKILL_DIR>/scripts/mivibe.js" tools` 列出全部工具；`tools <名称>` 查看该工具的 JSON Schema。参数不确定时先查 schema，不要凭记忆猜工具名或字段。
- `node "<SKILL_DIR>/scripts/mivibe.js" call <名称> '<JSON>'` 执行工具；JSON 较长或含引号时用 `call <名称> -` 从标准输入传入。
- 优先解析返回的 JSON，不要依赖给人看的表格输出。工具名中的点号是层级分隔，如 `device.list`、`automation.create`。

## 工作流决策

| 用户意图 | 工具链 |
| --- | --- |
| 列出家庭 | `home.list` |
| 找设备 | `device.list`（按家庭、房间定位） |
| 读设备能力与属性编号 | `device.spec` |
| 读属性或状态 | `device.get` |
| 改属性、开关设备 | `device.set` |
| 触发设备动作 | `device.action` |
| 设备改名 | `device.rename` |
| 列出场景 | `scene.list` |
| 读取场景/自动化规则 | `scene.get` |
| 运行手动场景 | `scene.run` |
| 创建手动场景 | `scene.cards` → `scene.create` |
| 创建自动化 | `scene.cards` → `automation.create` |

## 设备控制流程

1. **定位**：用 `home.list`、`device.list` 找到目标家庭、房间和设备。用户只说“客厅的灯”时，先列出候选，按房间消除歧义。
2. **查能力**：用 `device.spec` 读取该设备支持的服务、属性、动作编号、取值范围和权限，**不要凭型号猜属性名或编号**。
3. **读写**：读用 `device.get`，写用 `device.set`，触发动作用 `device.action`，改名用 `device.rename`。参数以 `tools <名称>` 的 schema 为准。
4. **回读确认**：写操作真实作用于物理设备，写完回读一次，把旧值到新值如实报告给用户。

**歧义处理**：发现同名设备（多盏灯、多个插座）时，把候选清单呈现给用户选择，绝不替用户猜一个去操作。

**副作用确认**：涉及卧室、夜灯、孩子房间、深夜时段的操作，动手前先确认一次。不要为验证成功反复开关设备。

## 场景与自动化流程

1. **查卡片**：用 `scene.cards` 读取目标设备支持的动作卡片、触发卡片和状态条件卡片，取真实的 `did` 与 `cardId`。
2. **创建/运行**：手动场景用 `scene.create`，运行用 `scene.run`；自动化用 `automation.create`，支持定时、事件、数值阈值、组合条件、否则动作与生效时段。
3. **示例映射**：“每天晚上十点关闭书房风扇” → 按房间定位风扇 → `scene.cards` 取关闭动作 → `automation.create`，定时触发参数形如 `{"type":"daily","at":"22:00"}`。
4. **回读确认**：创建后读回规则或场景，避免写入结果未知导致重复创建。

## 边界与安全红线

- 设备清单、家庭或房间名、`did`、型号、IP 属于家庭隐私，不输出到对话，更不上传外部服务。描述时用“客厅的灯”这类说法即可。
- 授权必须由用户本人扫码完成，本技能不代劳、不碰账号密码。
- 极客版中枢规则、内网穿透不在本技能范围；用户提出时说明当前技能不覆盖，不要尝试。
- 写入结果不明的回执，先读取场景、规则或设备状态再决定，避免重复写入。
- 自动化是真实生效的规则，创建前确认触发条件与动作，创建后回读。

## 来源与许可

程序本体来自开源项目 `ZZX-Cui/zzx-mijia-app-cli`（mivibe，GPL-3.0-or-later），底层协议来自 `@eyaeya/xgg-core`（GPL-3.0-or-later）。完整许可证见 `vendor/LICENSE`，第三方依赖与致谢见 `vendor/THIRD_PARTY.md`。本技能为非官方逆向工具，仅用于用户自有设备；小米接口变更可能导致失效。

## 参考

- `references/tools.md`：可用工具清单、参数要点与示例。
