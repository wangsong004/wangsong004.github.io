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
- 访客使用 GitHub 账号提交项目简介、关键词、截图和下载文件。确认投稿后，给对应的 Issue 加上 `project-published` 标签。项目库会读取这个标签下的公开投稿，作者由 GitHub 账号识别。移除标签即可从社区项目索引移除该投稿。
- 项目库显示各投稿在 GitHub 上收到的 👍。访客通过项目卡片的点赞链接打开对应 Issue。已有的 Hugo 项目可以在 `params.entries` 中设置 `author` 和 `issue`，关联同一作者和点赞记录。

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
