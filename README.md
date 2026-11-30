# China Chat Shell

把多个中国大模型的**官方网页端**收进一个干净的桌面窗口。

非官方、个人自用项目。不抓取、不修改任何平台的内容或接口，所有数据仍在各自平台。

## 这是什么

一个 Electron 桌面容器：

- 左侧窄侧栏聚合多个 AI 网页端，点击即切换
- 右侧网页用 Electron 官方 `WebContentsView` 承载，每个站点一个独立渲染进程
- 各站点独立登录态（cookie 按域名隔离），登录一次后保持

它不是 API 客户端，也不是逆向工具——本质是「带侧边栏导航的专用浏览器」，只是每个标签页跑在独立渲染进程里。

## 快速开始

### Windows 绿色版

下载 `chat-shell-win-x64.zip`，解压后双击 `chat-shell.exe`。免安装、免 Node。

### 源码运行（Linux / macOS / Windows）

```bash
npm install
npm start
```

> 如果卡在下载 Electron 二进制：
>
> ```bash
> cd node_modules/electron
> ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ node install.js
> ```

## 自定义模型

编辑 `config.json`，重启即可：

```json
{
  "models": [
    { "id": "doubao", "name": "豆包", "url": "https://www.doubao.com/chat/", "color": "#2b6cff" }
  ]
}
```

默认已收录 12 个国内模型：豆包、Kimi、DeepSeek、通义千问、智谱清言、腾讯元宝、讯飞星火、文心一言、MiniMax、阶跃星辰、百川、零一万物。

## 为什么不用 `<webview>`

Electron 45 的 `<webview>` 在部分平台上 guest 视口不随 CSS 尺寸同步（Windows 上表现为只渲染顶部一条、下方黑屏）。改用 `WebContentsView` + `setBounds` 显式定位后稳定铺满。

## 技术栈

Electron 45 · WebContentsView · 原生 HTML/CSS/JS

## 免责声明

本项目仅供学习与交流，与所聚合站点无任何关联，不代表官方。请遵守各平台的使用条款，勿用于商业或分发。
