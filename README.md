[![GFX100RF 54-module teardown, ray-traced in 8K60 HDR10](assets/works/gfx100rf-exploded.jpg)](https://disethanpro.github.io/ai-brief/)

# AI Brief · 每日 AI 情报站

**[Open the live site · 打开在线站点](https://disethanpro.github.io/ai-brief/)**

An interactive daily brief. Plain HTML, CSS and JavaScript that reads JSON files from the repository: no build step, no server, no hosting bill on GitHub Pages.

一个可以换期阅读、查看拆解图的每日情报站。纯 HTML、CSS、JavaScript，内容就是仓库里的 JSON 文件：不用构建，不用服务器，放在 GitHub Pages 上没有托管费。

[English](#english) · [中文](#中文)

---

## English

### What you get

- **A daily brief.** Each issue is one JSON file with a verdict, details and sources for every entry.
- **A tech radar.** Two lists: tools you have adopted, and tools you are still watching.
- **A hero built for one strong image.** Numbered callouts link the picture to its parts list.
- **Light and dark themes, Chinese and English interface.** On phones the tabs sit at the bottom, within reach of your thumb.
- **No dependencies.** No framework, no web fonts, no trackers.

### The work on the front page

Both films were rendered with a 16-bit linear ray tracing pipeline and released in 8K60 HDR10.

| Film | Modules | Faces | Watch |
|---|---|---|---|
| Fujifilm GFX100RF teardown, built entirely in code | 54 | 383,000 | [YouTube](https://youtu.be/9uNOr2PMmI4) |
| DJI FlyCart 100 teardown | 25 | 750,000 | [YouTube](https://youtu.be/zBdgx6qGmnY) |

### Set up a preview

Everything happens on github.com. Nothing to install.

1. **Fork** this repository. If you name the fork `your-name.github.io`, the site opens at that address. Any other name opens at `your-name.github.io/repository-name/`.
2. **Add your name.** Edit `index.html` and change the two sections marked `EDIT 1 / 2` (page title, link preview) and `EDIT 2 / 2` (brand, repository link, intro, schedule, links, works). No renders to show yet? Replace the whole list with `works: []`; the hero image and the Works page disappear.
3. **Replace the content.** Put the [starter files](#starter-files--空白起步文件) below into `data/`, and delete the dated files that came with the fork.
4. **Publish.** Go to Settings → Pages, choose *Deploy from a branch*, then `main` and `/ (root)`. The first deployment usually takes a minute or two.

### Publish a new issue

1. Add `data/YYYY-MM-DD.json`.
2. In `data/manifest.json`, add the date to `dates`, then update `latest`, `totalIssues` and `updatedAt`.
3. Commit. GitHub Pages redeploys by itself.

Any script or scheduled job that can write these two files and push can run the site for you. Keep API keys in your own environment or in GitHub Actions secrets, never in the repository: everything here is public.

### Reuse

The code, starter files, renders and published content are not licensed for commercial use. Contact the respective rights holders before any commercial use. Product names belong to their owners. This independent project is unaffiliated with FUJIFILM or DJI.

If the template saves you an evening, a star helps other people find it.

---

## 中文

### 你会得到什么

- **每日早报**：一期一个 JSON 文件，每条都有结论、细节和来源。
- **技术风向标**：两张清单，一张是已经用上的工具，一张是还在观察的。
- **为一张好图准备的首屏**：图上的编号和零件图例互相对应。
- **纸面与暗室双主题，中英双语界面**：手机上 Tab 在屏幕底部，单手就能切换。
- **零依赖**：没有框架、没有网络字体、没有统计脚本。

### 首页的两部作品

两部都走 16-bit 线性光追管线，以 8K60 HDR10 发布。

| 作品 | 模块 | 面数 | 观看 |
|---|---|---|---|
| Fujifilm GFX100RF 纯代码拆解 | 54 | 38.3 万 | [YouTube](https://youtu.be/9uNOr2PMmI4) |
| DJI FlyCart 100 拆解 | 25 | 75 万 | [YouTube](https://youtu.be/zBdgx6qGmnY) |

### 搭建预览

全程在 GitHub 网页上完成，不用安装任何东西。

1. **Fork 本仓库**。仓库名取 `你的用户名.github.io`，网址就是它；取别的名字，网址是 `你的用户名.github.io/仓库名/`。
2. **换成你的名字**。编辑 `index.html`，改两段有标记的内容：`EDIT 1 / 2`（标题与分享卡片）和 `EDIT 2 / 2`（品牌、仓库地址、简介、更新时间、链接、作品）。暂时没有作品，就把整个列表换成 `works: []`，首屏大图和代表作页会自动隐藏。
3. **换掉内容**。把下面的[空白起步文件](#starter-files--空白起步文件)放进 `data/`，并删除 Fork 带过来的日期文件。
4. **发布**。进入 Settings → Pages，选 *Deploy from a branch*，再选 `main` 和 `/ (root)`。首次部署一般要等一两分钟。

### 发布新一期

1. 新增 `data/YYYY-MM-DD.json`。
2. 在 `data/manifest.json` 的 `dates` 里加上日期，并更新 `latest`、`totalIssues` 和 `updatedAt`。
3. 提交，GitHub Pages 会自动重新部署。

任何能写好这两个文件并推送的脚本或定时任务，都可以替你每天更新。API Key 请放在自己的环境变量或 GitHub Actions Secrets 里，不要写进仓库，这里的一切都是公开的。

### 复用说明

本站代码、起步文件、作品图和已发布内容均未开放商用授权。如需商用，请事先取得相应权利人的许可。产品名称归各自权利人所有，本项目与 FUJIFILM、DJI 无隶属关系。

如果这个模板帮你省下一个晚上，点个 Star 能让更多人找到它。

---

## Starter files · 空白起步文件

Use your own date in all three places: the file name, `date`, and the manifest. 日期要改三处：文件名、`date` 和 manifest。

<details open>
<summary><code>data/manifest.json</code></summary>

```json
{
  "schemaVersion": 1,
  "latest": "2027-01-01",
  "totalIssues": 1,
  "updatedAt": "2027-01-01 08:30",
  "dates": ["2027-01-01"]
}
```

</details>

<details>
<summary><code>data/2027-01-01.json</code></summary>

```json
{
  "date": "2027-01-01",
  "headline": "Your first headline",
  "summary": "One or two sentences on what matters today.",
  "items": [
    {
      "title": "Name of the tool or paper",
      "watchlistTrigger": false,
      "verdictType": "watch",
      "verdictLabel": "Watching",
      "details": "What changed. Use `backticks` for names and **double asterisks** for emphasis.",
      "workflow": "How it fits into your work.",
      "scenario": "When you would reach for it.",
      "verdictDetail": "Your call, and what would change your mind.",
      "sources": [
        { "label": "Release notes", "url": "https://example.com" }
      ]
    }
  ],
  "editorial": [
    { "title": "An observation", "body": "A short paragraph in your own voice." }
  ]
}
```

</details>

<details>
<summary><code>data/radar.json</code></summary>

```json
{
  "watching": [
    {
      "name": "**Tool name**",
      "domain": "Category",
      "note": "What you are waiting to see.",
      "nextCheck": "2027-01-15",
      "url": "https://example.com"
    }
  ],
  "adopted": [
    {
      "name": "**Tool name**",
      "domain": "Category",
      "note": "What your own test showed.",
      "date": "2027-01-01"
    }
  ],
  "updatedAt": "2027-01-01 08:30"
}
```

</details>

### Fields · 字段

| Field · 字段 | Meaning · 含义 |
|---|---|
| `verdictType` | `adopt` draws a solid square, `watch` a hollow one. `adopt` 显示实心方块，`watch` 显示空心方块 |
| `verdictLabel` | Label in the Chinese interface; the English interface shows Adopted or Watching. 中文界面显示的结论文字，英文界面固定显示 Adopted 或 Watching |
| `watchlistTrigger` | `true` marks a re-check of something already on the radar. `true` 表示这是风向标里已有条目的复核 |
| `sources` | List of `label` and `url`; links must start with `http`. 来源列表，链接须以 `http` 开头 |
| `editorial` | Optional closing notes; `[]` hides the section. 编者按，写 `[]` 则隐藏 |
| `nextCheck` | When to look at a watched tool again. 观察项的下次复查日 |
