# mivibe 工具参考

所有工具通过技能包启动器调用：`node "<SKILL_DIR>/scripts/mivibe.js" call <工具名> '<JSON>'`，其中 `SKILL_DIR` 为本技能目录（含 SKILL.md 的文件夹，安装后由运行时给出）。启动器自动定位同包内的 CLI，与当前工作目录无关，无需 npm ci。JSON 较长时用 `call <工具名> -` 从标准输入传入。参数不确定时用 `node "<SKILL_DIR>/scripts/mivibe.js" tools <工具名>` 取最新 schema。

下列为本 Skill 范围内的工具（极客版 `geek.*` 与内网穿透 `tunnel.*` 不在范围内）。

## 账号与授权

- `account.status` — 无参数。返回 `{"authenticated": true/false}`。
- `account.login.start` — 无参数。生成米家 App 授权二维码；已登录时直接返回状态。客户端不显示图片时返回本机浏览器预览链接。
- `account.login.finish` — `waitMs`（整数 1–60000，默认 20000）。用户扫码后查询授权结果，仍在等待可再次调用。
- `account.logout` — 无参数。清除本地米家会话。

## 家庭与设备

- `home.list` — 无参数。返回可访问的家庭与房间，取 `homeId`。
- `device.list` — 必填 `homeId`（纯数字字符串）。返回该家庭设备，含 `did`、`名称`、`型号`、`房间`，用于定位目标设备。
- `device.spec` — 必填 `homeId`、`did`（字符串）。返回该设备的 MIoT 服务、属性、动作编号（`siid`/`piid`/`aiid`）、取值范围、读写权限与参数。**写操作前必查，不要猜编号。**
- `device.get` — 必填 `homeId`、`did`、`siid`（整数≥1）、`piid`（整数≥1）；可选 `source`：`auto` / `device`（实时值）/ `cache`（云缓存）。读离线设备时用 `cache` 并标注可能是旧值。
- `device.set` — 必填 `homeId`、`did`、`siid`、`piid`、`value`（布尔/数字/字符串，按 spec 规定的类型）。写入属性。
- `device.action` — 必填 `homeId`、`did`、`siid`、`aiid`；可选 `inputs`（按 spec 顺序的参数值数组）。调用设备动作。
- `device.rename` — 必填 `homeId`、`did`、`name`（1–64 字符）。改米家 App 中的设备名，并从家庭清单读回。

## 场景与自动化

- `scene.list` — 必填 `homeId`。列出该家庭的手动场景、自动化和语音场景，取 `sceneId`。
- `scene.get` — 必填 `homeId`、`sceneId`。读取场景名称、启用状态、触发器、条件、动作与生效时间。
- `scene.cards` — 必填 `homeId`、`did`。返回该设备可用的触发卡、状态条件卡、动作卡及创建规则所需的 `cardId`。
- `scene.create` — 必填 `homeId`、`name`（≤100）、`actions`（1–64 项）；可选 `timeZone`（默认 `Asia/Shanghai`）。
  - 动作项二选一：① 设备动作 `{did, cardId, value?, inputs?, delaySeconds?}`；② 引用手动场景 `{sceneId, delaySeconds?}`。
  - `inputs` 为 `scene.cards` 返回参数的按顺序取值，固定参数由卡片提供；`delaySeconds` 为相对场景开始的秒数。
- `scene.run` — 必填 `homeId`、`sceneId`。按 ID 运行手动场景。
- `automation.create` — 必填 `homeId`、`name`（≤100）、`actions`、`trigger`。
  - `trigger`：单个或数组（1–64）。每项二选一：
    - 定时 `{type:"daily", at:"HH:MM"}`（`HH:MM` 为 24 小时制，如 `22:00`）
    - 设备卡 `{type:"device", did, cardId, value?}`
  - 任一触发器发生时评估条件。
  - `conditions`（可选，1–64 项）：`{did, cardId, value?, durationSeconds?}`，`value` 可为数字或 `[下限, 上限]` 二元数组（区间）。
  - `conditionMode`：`all`（默认）或 `any`。
  - `elseActions`（可选，1–64 项）：结构与 `actions` 相同，条件不满足时执行。
  - `activeWindow`（可选）：`{from:"HH:MM", to:"HH:MM", weekdays:[0-6]}`，`0` 为星期日，`1` 为星期一。
  - `actions` 项结构同 `scene.create`。

## 常见映射示例

- “把书房风扇调到二档” → `home.list` → `device.list` 定位风扇 → `device.spec` 查二档对应属性/取值 → `device.set`。
- “运行晚安场景” → `home.list` → `scene.list` 找 `sceneId` → `scene.run`。
- “温度超过 28 度时打开书房风扇” → `home.list` → `device.list` 找风扇和温度传感器 `did` → `scene.cards` 取温度条件卡与开启动作卡的 `cardId` → `automation.create`，`trigger` 用设备温度卡、`conditions` 用温度阈值卡 `value: 28` 或区间。
- “每天 22:00 关闭书房风扇” → `scene.cards` 取关闭动作卡 → `automation.create`，`trigger` 用 `{"type":"daily","at":"22:00"}`。

## 注意事项

- `did`、`homeId` 都从工具返回中取，不要手写或猜测。
- 同名设备用房间或家庭消除歧义，拿不准先问用户。
- 写完回读确认，避免重复写入；写入结果不明的回执先读状态。
