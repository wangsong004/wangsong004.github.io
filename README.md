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
- 审核 `.github/ISSUE_TEMPLATE/project-submission.yml` 收到的投稿后，在 `content/project/` 下为新项目添加页面和 `featured` 封面图，再把页面路径加入索引。可选的 `file` 字段接受项目页面附件的文件名、站内公开文件的路径或公开的 HTTPS 下载链接。
- 审核通过的项目随下一次 GitHub Pages 部署公开展示。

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
