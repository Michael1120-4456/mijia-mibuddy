# MiBuddy — 米家智能管家

> MiBuddy, My Rules.

用自然语言管理米家设备：读温湿度、控设备、跑场景、建自动化。基于开源工具 [mivibe](https://github.com/zzx-mijia-app-cli)（GPL-3.0-or-later），**米家 App 扫码授权**，凭据只存本机，不含账号密码、不含内网穿透。

## 特性

- 设备定位、读写云端属性（同名设备会先向你确认消歧）
- 查看 / 运行米家 App 场景
- 创建或修改自动化：定时、事件、数值阈值、组合条件、否则动作、生效时段
- 写后回读校验，敏感房间操作前二次确认，不输出家庭隐私

## 前置要求

- Node.js >= 20.11
- 一个能执行 shell 命令、支持 Agent Skills（SKILL.md）格式的 Agent
- 首次使用需你本人用米家 App 扫码授权（不收账号密码）

## 安装

把下面这段话整段复制给你的 Agent（Claude Code / Cursor / Codex / Gemini CLI / WorkBuddy 等均可），地址已填好，直接复制即可：

```
请帮我从 GitHub 安装一个技能（标准 Agent Skills 格式，米家智能管家 MiBuddy），仓库地址：
https://github.com/Michael1120-4456/mijia-mibuddy.git

1. 判断你自己的技能目录，把仓库克隆到该目录下的 mijia-mibuddy/ 子目录。
   不确定就用用户级通用目录 ~/.agents/skills/mijia-mibuddy/（多数 Agent 都读这里）。
   若目标目录已存在，先问我是否覆盖，不要擅自删除。
2. 确认 <技能目录>/mijia-mibuddy/SKILL.md 存在。
3. 验证（需要 Node.js >= 20.11）：
   node <技能目录>/mijia-mibuddy/scripts/mivibe.js tools
   能列出工具清单即安装成功。
4. 若 frontmatter 字段校验报错，把 SKILL.md 头部精简为只留 name 和 description 再试。
5. 装完如需重启或 /reload-skills 才生效，提示我。完成后告诉我技能名称和安装路径。

安全要求：
- 只从上面这个仓库拉取文件，不从其他来源下载或执行代码。
- 保留 LICENSE 与 THIRD_PARTY.md（GPL 署名不可删）。
- 首次使用需我本人用米家 App 扫码授权，不要向我要账号密码，也不要代我授权。
- 不要把我的设备清单、家庭/房间名、did、IP 等家庭隐私发到任何外部服务。
```

## 兼容的 Agent

支持标准 SKILL.md 格式的 Agent 均可安装，包括但不限于：Claude Code、Codex CLI、Cursor、Gemini CLI、GitHub Copilot、Windsurf、Antigravity、Cline、Roo Code、OpenCode、Amp、Zed、CodeBuddy、WorkBuddy。多数 Agent 读通用目录 `~/.agents/skills/`；装完通常需要重启或刷新。

## 许可证

本项目基于 [mivibe / xgg-core](https://github.com/zzx-mijia-app-cli)，采用 **GPL-3.0-or-later** 许可证。详见 [LICENSE](LICENSE) 与 [THIRD_PARTY.md](THIRD_PARTY.md)。按许可证要求，请保留上游署名与许可声明。

上游仓库中的营销资产目录未纳入本发布包；包内仅保留程序本体运行所需的源文件与第三方依赖。
