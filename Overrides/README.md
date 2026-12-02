# 客户端扩展覆写脚本 (Overrides)

本目录存放针对各代理客户端本地扩展、预处理或覆写脚本的配置示例。

## 文件列表

- **`clash-party-override.example.js`**：适用于 **Clash Party**、**FlClash** 以及 **Clash Verge Rev** 的 JavaScript 扩展覆写脚本示例，用于注入 Age 解密私钥、过滤客户端分流规则及隐藏空策略组。
- **`clash-party-provider-urls.example.js`**：适用于 **Clash Party**、**FlClash** 以及 **Clash Verge Rev** 的订阅链接覆写脚本示例，专门用于给通用配置（如 `Clash-Template-Config.yml`）填充 `proxy-providers-common` 对应的订阅链接，并按需自动激活默认被注释的 `add-on` / `warp` / `local`。

## 安全提示

- 本目录仅提供包含占位符的**脚本示例模板**。
- **严禁将真实 Age 解密私钥（`AGE-SECRET-KEY-1...`）或含鉴权 Token 的真实订阅链接提交至 Git 仓库**。
- 请在本地将私钥与真实订阅链接安全存放在 Bitwarden 或本地密码管理器中，仅在客户端本地扩展设置中填入。
