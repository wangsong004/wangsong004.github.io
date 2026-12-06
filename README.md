# Song Wang Personal Homepage

This repository contains the Hugo Blox source for [wangsong004.github.io](https://wangsong004.github.io/).

The site presents Song Wang's work in geometry processing, additive manufacturing, targeted dental algorithms, nesting algorithms, and implicit modeling.

## Structure

- `content/home/` contains homepage sections.
- `content/about/` contains the resume-style About page.
- `content/project/` contains portfolio project pages.
- `content/authors/admin/_index.md` stores the primary profile and social links.
- `config/_default/` contains site configuration, menus, SEO, and theme settings.

## 项目库与投稿

- 项目库位于 `/project-library/`。在 `content/project-library/index.md` 的 `params.entries` 中编辑项目简介、分类、标签和下载入口。
- 访客使用 GitHub 账号提交项目简介、关键词、截图和下载文件。审核后给对应 Issue 加上 `project-published` 标签。GitHub Actions 会重新发布项目索引，作者由 GitHub 账号识别。移除标签会重新部署并移除该社区投稿。
- 项目索引和作者页读取随 GitHub Pages 发布的静态项目列表。网站在后台更新 👍 数量，GitHub API 暂时不可用时保留最近发布或成功读取的数字。已有的 Hugo 项目可在 `params.entries` 中通过 `author` 和 `issue` 关联作者与点赞记录。

## Local Build

Install the Hugo Extended version used by the GitHub Pages workflow, then run:

```powershell
hugo server
```

If Hugo Modules are slow to download because direct GitHub access is unstable, set a Go module proxy before building:

```powershell
$env:HUGO_MODULE_PROXY = "https://goproxy.cn,direct"
$env:GOPROXY = "https://goproxy.cn,direct"
hugo --minify --baseURL "https://wangsong004.github.io/"
```

The GitHub Actions workflow builds and deploys the site to GitHub Pages on pushes to `main`.
