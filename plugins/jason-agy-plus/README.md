# Jason Plus

给 Google Antigravity 桌面客户端用的小型增强插件，和 [Agy Powertools](https://github.com/WhiteBr1ck/agy-powertools) **并排安装**，不改 Powertools 的文件，也不改官方安装包。

界面在窗口左下角（输入框附近），不占用 Powertools 的右侧栏。

## 有什么功能

1. **暖纸主题**：浅色是接近 Claude 的暖白纸面和陶土橙按钮，深色是暖炭纸底。如果电脑里已经装着更纱黑体或 Anthropic 字体，会优先用它们；没有就用苹方等系统字体。可在设置里关掉。
2. **一键交接**：点「交接」，会把当前对话的目标、已完成、待办、关键文件和最近报错整理成一段话，复制到新对话里就能接着干。
3. **上下文拆解**：按对话正文、工具结果、日志、规则、技能估算占用。这是本地估算，不是官方精确账单。
4. **状态灯**：蓝灯就绪或正在工作，黄灯超过一分钟没进展，红灯是最近出错了。
5. **额度提醒**：额度只读 Powertools 已经采到的本地记录。剩余不到 20% 时，窗口上方会出横幅，Mac 上还会发系统通知。不会额外访问 Google 账号接口，也不会读取登录令牌。

每一项都可以在「设置」里单独开关，默认全部打开。这些功能都不改 Agent 读文件或日志的方式，也没有缓存保温。

## 怎么看、怎么用

重新打开 Antigravity 后，聊天输入框附近会出现一条小工具条：

- 左边圆点是工作状态，点它可以看说明
- **交接**：打开摘要，点「复制」
- **上下文**：看各类占用
- **设置**：开关功能

## 安装和卸载

```sh
sh ./install.sh
```

装到 `~/.gemini/config/plugins/jason-agy-plus/`。如果 Antigravity 已经打开，请在方便的时候自己重新打开一次，不要强行退出正在进行的工作。

```sh
sh ./uninstall.sh
```

只删除本插件和它的设置。加 `--purge-source` 才会连源码文件夹一起删。不会动 Powertools，也不会动官方客户端。

## 许可

MIT。暖纸配色和字体思路来自 `Anarcadia/chuanban-antigravity-theme-patch`（MIT）；状态灯思路来自 `nkjDSLcvanv/antigravity-codex-theme`（MIT）。详见 `LICENSE` 和 `NOTICE`。没有使用 GPL 代码。
