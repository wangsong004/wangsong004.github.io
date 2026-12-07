const repository = 'wangsong004/wangsong004.github.io';
const publishedLabel = 'project-published';

export const issueLink = (number) => `https://github.com/${repository}/issues/${number}`;

function sectionFields(markdown) {
  const headings = /(?:^|\n)### (项目名称|项目简介|项目分类|关键词|分类或关键词|软件截图或渲染图|项目文件|GitHub 仓库或下载链接|发布许可)[ \t]*\n/g;
  const matches = [...markdown.matchAll(headings)];
  return Object.fromEntries(matches.map((match, index) => {
    const field = markdown.slice(match.index + match[0].length, matches[index + 1]?.index).trim();
    return [match[1], field === '_No response_' ? '' : field];
  }));
}

function links(text = '') {
  const valid = [];
  for (const match of text.matchAll(/https:\/\/[^\s<>)\]"']+/giu)) {
    try {
      const url = new URL(match[0]);
      if (!url.username && !url.password) valid.push(url);
    } catch {
      // Ignore incomplete links in the submission.
    }
  }
  return valid;
}

function githubImage(url) {
  return (url.hostname === 'github.com' && url.pathname.startsWith('/user-attachments/assets/'))
    || url.hostname === 'user-images.githubusercontent.com';
}

export function readProject(issue) {
  if (issue.pull_request || !Number.isSafeInteger(issue.number) || !issue.user?.login) return null;

  const fields = sectionFields(typeof issue.body === 'string' ? issue.body.replace(/\r\n/g, '\n') : '');
  const title = (fields['项目名称'] || issue.title.replace(/^\[项目投稿\]\s*/u, ''))
    .replace(/\s+/gu, ' ').slice(0, 120);
  const summary = (fields['项目简介'] || '查看 GitHub 上的完整投稿。')
    .replace(/\s+/gu, ' ').slice(0, 500);
  const tags = [...new Set((fields['关键词'] || fields['分类或关键词'] || '')
    .split(/[,，、;；\n]/u).map((tag) => tag.trim().slice(0, 80)).filter(Boolean))].slice(0, 20);
  const cover = links(fields['软件截图或渲染图']).find(githubImage);
  const attachment = links(fields['项目文件'])[0];
  const projectUrl = links(fields['GitHub 仓库或下载链接'])[0];
  const likes = issue.reactions?.['+1'];

  return {
    number: issue.number,
    title,
    summary,
    tags,
    category: fields['项目分类']?.slice(0, 40) || '其他',
    author: issue.user.login,
    cover: cover?.href,
    attachment: attachment?.href,
    projectUrl: projectUrl?.href,
    likes: Number.isSafeInteger(likes) && likes >= 0 ? likes : null,
  };
}

export async function readPublishedProjects({ token, fresh = false } = {}) {
  const url = new URL(`https://api.github.com/repos/${repository}/issues`);
  const pageSize = 100;
  url.search = new URLSearchParams({
    labels: publishedLabel, state: 'all', sort: 'created', direction: 'desc', per_page: String(pageSize),
  });

  const projects = new Map();
  let page = 1;
  while (true) {
    url.searchParams.set('page', String(page));
    const response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: fresh ? 'no-cache' : 'default',
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error(`GitHub responded with ${response.status}`);

    const batch = await response.json();
    for (const issue of batch) {
      const project = readProject(issue);
      if (project) projects.set(project.number, project);
    }
    if (batch.length < pageSize) return projects;
    page += 1;
  }
}

export async function readProjectSnapshot() {
  const url = new URL('./community-feed.json', import.meta.url);
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`Project index responded with ${response.status}`);
  const projects = await response.json();
  return new Map(projects.map((project) => [project.number, project]));
}

export async function readIssueLikes(number) {
  const response = await fetch(`https://api.github.com/repos/${repository}/issues/${number}`, {
    cache: 'no-cache',
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`GitHub responded with ${response.status}`);
  return readProject(await response.json())?.likes ?? null;
}
