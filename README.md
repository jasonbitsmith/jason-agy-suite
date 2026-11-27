# Jason Agy Suite

把 [Agy Powertools](https://github.com/WhiteBr1ck/agy-powertools) v2.16.10 和 **Jason Plus** 打成一个套件：一次安装、一次卸载，在 Google Antigravity 桌面客户端里并排使用。

Powertools 负责汉化、紧凑界面、用量统计、会话分支等完整功能；Jason Plus 补上暖纸主题、一键交接、更细的上下文拆解、四态状态灯和额度不足提醒。两者都是官方格式插件，互不改对方的源码。

> 这是社区整合发行版，不是 Google 官方项目，也不是 WhiteBr1ck 官方仓库。Powertools 的版权仍归原作者。

## 需要先装 Powertools 吗？

不需要。本套件已经包含 Powertools v2.16.10，安装脚本会把两个插件一起放到 `~/.gemini/config/plugins/`。

Jason Plus 也可以单独使用（主题、交接、上下文拆解、状态灯都不依赖 Powertools）。额度不足提醒会读取 Powertools 已经采到的本地额度记录；套件里两者会一起安装，所以这项也能用。

## 功能简介

### Agy Powertools（原项目）

- 界面多语言、类 Codex 紧凑排版与阶段汇报
- 上下文与速度统计、本地用量看板
- 会话分支、消息编辑
- 可选多账号切换和免 TUN 代理（默认关闭）

完整说明见 [`plugins/agy-powertools/README.md`](plugins/agy-powertools/README.md)。

### Jason Plus

- **暖纸主题**：浅色接近 Claude 的暖白纸面和陶土橙按钮，深色是暖炭纸底；若系统已安装更纱黑体或 Anthropic 字体会优先使用
- **一键交接**：把当前对话的目标、已完成、待办、关键文件和最近报错整理成一段话，复制到新对话就能接着干
- **上下文拆解**：按对话正文、工具结果、日志、规则、技能估算占用（本地估算，不是官方账单）
- **四态状态灯**：就绪 / 执行中 / 等待过久 / 出错
- **额度提醒**：剩余不到 20% 时，窗口上方出横幅；在 macOS 上还会发系统通知

Jason Plus 的界面在输入框附近的左下角，不占用 Powertools 的右侧栏。五项都可以在「设置」里单独关闭。

## 安装

**已在 macOS 上实测。** Windows 和 Linux 可以用同样的安装脚本（Powertools 本身支持这三个系统；Jason Plus 的主题、交接、拆解和状态灯也走本机调试端口。系统通知目前只在 macOS 发送）。

需要已经安装并启动过一次 Antigravity。建议使用 Node.js 22.13 或更高版本（没有的话，Powertools 会尝试用客户端自带运行环境）。

### macOS / Linux

下载本仓库 [Releases](https://github.com/jasonbitsmith/jason-agy-suite/releases) 里的压缩包，解压后在目录中运行：

```sh
sh ./install.sh
```

或直接克隆：

```sh
git clone --depth 1 https://github.com/jasonbitsmith/jason-agy-suite.git
cd jason-agy-suite
sh ./install.sh
```

如果 Antigravity 已经打开，请在方便的时候自己重新打开一次，不要强行退出正在进行的工作。

### Windows

在解压后的目录中用 PowerShell 运行：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
```

## 卸载

```sh
sh ./uninstall.sh
```

默认会同时移除套件安装的 Powertools 和 Jason Plus。如果只想拿掉 Jason Plus、留下 Powertools：

```sh
sh ./uninstall.sh --keep-powertools
```

保留下来的仍是套件版 Powertools（已关闭官方仓库自动更新）。若要换回官方原版，请到 [WhiteBr1ck/agy-powertools](https://github.com/WhiteBr1ck/agy-powertools) 重新安装。

Windows 可用 `.\uninstall.ps1`，同样支持 `-keep-powertools` 参数（写作 `--keep-powertools`）。

## 更新说明（重要）

套件版已经**关闭** Powertools 应用内「立即更新」。因为它本来会去官方仓库拉取只包含 Powertools 的安装包，那样会拆散这套组合。

以后更新请到本仓库 Releases 下载新的完整压缩包，再运行一次 `install.sh` / `install.ps1`。

## 安全说明

- 只连接本机 `127.0.0.1` 调试端口，不访问外网接口来读取账号或额度
- 不读取、不打印 OAuth 令牌或 `accounts.json` 一类凭据文件
- 不调用 Google 的账号 / 额度 API；额度提醒只用 Powertools 已经写在本地的采样记录
- 不修改 Antigravity 安装包（不打 asar 补丁，不破坏签名）
- 不改变 Agent 读文件或日志的方式，也没有缓存保温

## 许可与致谢

本套件以 MIT 许可发布。请保留原作者的版权声明。

- **Agy Powertools**：Copyright (c) 2026 WhiteBr1ck，MIT。上游仓库：[WhiteBr1ck/agy-powertools](https://github.com/WhiteBr1ck/agy-powertools)。本套件中的副本改动见 [`plugins/agy-powertools/SUITE-CHANGES.md`](plugins/agy-powertools/SUITE-CHANGES.md)。
- **Jason Plus**：MIT。暖纸配色和字体思路来自 [Anarcadia/chuanban-antigravity-theme-patch](https://github.com/Anarcadia/chuanban-antigravity-theme-patch)（MIT）；状态灯思路来自 [nkjDSLcvanv/antigravity-codex-theme](https://github.com/nkjDSLcvanv/antigravity-codex-theme)（MIT）。完整声明见 [`plugins/jason-agy-plus/NOTICE`](plugins/jason-agy-plus/NOTICE)。

---

## English

Jason Agy Suite bundles **Agy Powertools v2.16.10** (Copyright (c) 2026 WhiteBr1ck, MIT) with **Jason Plus**. You do not need to install Powertools first — one installer places both official-format plugins under `~/.gemini/config/plugins/`.

Jason Plus adds a Claude-like warm-paper theme, a one-click session handoff summary, a finer local context breakdown, a four-state status light, and a low-quota banner (macOS notification included). Quota alerts read Powertools’ local samples only; they never call Google OAuth or quota APIs, and the plugins never read token files. All work stays on localhost.

**macOS is the tested platform.** Windows and Linux can use the same scripts (`install.sh` / `install.ps1`). System notifications are macOS-only for now.

In-app “Update now” from upstream Powertools is disabled in this build, so an official Powertools-only package cannot split the suite. To update, download a new full zip from Releases and run the installer again.

Uninstall with `sh ./uninstall.sh`. Add `--keep-powertools` if you want to keep the Powertools copy (it remains the suite build, not the official upstream installer).
