# Nezha-Theme

哪吒监控 V2 的 Liquid Glass 访客主题。基于官方用户前端 [nezha-dash-v2 v2.7.0](https://github.com/hamster1963/nezha-dash-v2/tree/v2.7.0)，使用 [@zakisheriff/liquid-glass](https://github.com/zakisheriff/Liquid-Glass) 4.0.3。

## 主题效果

- 顶栏按钮、总览面板、地图与列表开关、服务器分组以及详情页导航采用液态玻璃组件。
- 搜索采用玻璃输入框和可下滑关闭的面板，保留 Ctrl/⌘+K、方向键及 Enter。
- 支持亮色、暗色和跟随系统。节点列表使用轻量透色卡片，让实时刷新的指标易读。
- 沿用官方前端的节点数据、REST / WebSocket、登录入口和历史图表能力。资源用量进度条继续作为只读指标展示。

## 安装与回退

本包适用于 **哪吒 V2 的 Official 用户主题**，按官方用户前端 **v2.7.0** 构建。发布包是完整的用户前端静态产物。请先在测试实例确认版本与实际配置。

1. 下载发布页的 `dist.zip`，可用 `SHA256SUMS.txt` 核对文件。
2. 确认用户主题配置为 `user_template: user-dist`，并确认 Dashboard 的进程工作目录。若该目录已有 `user-dist/` 覆盖层，先备份整目录。Docker 安装可通过 `docker inspect` 查看容器工作目录和现有挂载。
3. 将 ZIP 内 `dist/` 的**内容**作为完整的一套放到 `<Dashboard 工作目录>/user-dist/`。Docker 将解压后的 `dist/` 目录挂载到容器工作目录下的 `user-dist/`。最终应能在目标目录直接看到 `index.html`、`assets/` 和 `licenses/`。
4. 切换覆盖目录或容器挂载后，打开访客页，验证首页、实时节点、搜索跳转以及详情页直接刷新。原 Qinglan 自定义代码可保留，主题会停用旧的样式类并保留运行配置。原背景仍由原图床加载。
5. 回退时恢复第 2 步备份的覆盖层。之前使用内嵌 Official 的实例可移走新覆盖目录或移除对应挂载，Dashboard 将回退到原来的内嵌资源。部署和回退步骤均针对访客静态文件。

[哪吒主题覆盖和回退文档](https://nezha.wiki/developer/theme-development.html)

## 本地开发

需要 Node.js 22+ 与项目指定的 pnpm 11。模拟数据默认使用 8008 端口。

```sh
pnpm install --frozen-lockfile
pnpm dev:mock:guest
pnpm verify
```

构建产物在 `dist/`。本仓库的源码遵循 Apache-2.0，Liquid Glass 组件库遵循 MIT。静态发布包在 `dist/licenses/` 附带许可证与相关声明。
