# merryfar 官网 · 静态发布产物

> **这是生成物仓库，不要在这里手改任何文件。**
> 任何手工修改都会在下次发布时被整体覆盖，并且会让线上与 WordPress 后台悄悄不一致。

内容源是私有仓库 `AI_MLF_WEB` 里的 WordPress 实例；本仓库由 `publish.cmd` 生成。

## 本次构建

| 项 | 值 |
|---|---|
| 源仓库 commit | `ffed7a0`（2026-12-13T16:00:09+08:00） |
| 导出时间 | 2026-12-13 16:01:05 +0800 |
| 站点模式 | preview（辅站：noindex，不参与搜索收录） |
| 路径前缀 | `/MLF_WEB` |
| canonical 域名 | https://example.com |
| 文件数 | 44 |

## 怎么更新

1. 在 `AI_MLF_WEB` 里启动本地 WordPress，改内容或改主题
2. 双击 `publish.cmd`
3. 脚本会导出、校验、提交并推送本仓库，Pages 随后自动部署

## 怎么发布

本仓库 Settings → Pages → Source 选 **GitHub Actions**。
`.github/workflows/pages.yml` 每次 push 到 `main` 即整仓部署。
