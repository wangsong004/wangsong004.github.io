import { issueLink, readIssueLikes, readProjectSnapshot, readPublishedProjects } from './community.js?v=3';

const form = document.querySelector('.search');
const search = document.querySelector('#project-search');
const filters = document.querySelector('.filters');
const count = document.querySelector('.result-count');
const empty = document.querySelector('.empty');
const cardGrid = document.querySelector('#project-results');
const authorGrid = document.querySelector('#author-results');
const pagination = document.querySelector('.catalog-pagination');
const status = document.querySelector('.community-status');
const retry = document.querySelector('[data-retry]');
const template = document.querySelector('#submitted-card');
const bundledCards = [...cardGrid.querySelectorAll('.card')];
const normalize = (value) => value.normalize('NFKC').toLowerCase().trim();
const projectsPerPage = 24;
const openedLikeLinks = new WeakSet();

const initialUrl = new URL(window.location.href);
const author = initialUrl.searchParams.get('author') || '';
const authorKey = normalize(author);
const authorsView = !authorKey && initialUrl.searchParams.get('view') === 'authors';
let category = authorsView ? '' : initialUrl.searchParams.get('category') || '';
let loading = false;
let feedChecked = false;
let likeCard = null;
let displayLimit = projectsPerPage;
let communityCards = [];
search.value = initialUrl.searchParams.get('q') || '';

function catalogLink(parameters = {}) {
  const url = new URL(initialUrl.pathname, initialUrl.origin);
  url.search = new URLSearchParams(parameters);
  url.hash = 'catalog';
  return url.href;
}

function setLikeCount(card, likes) {
  const link = card.querySelector('.like-link');
  if (!link) return;

  const label = likes === null ? '点赞' : `点赞 ${likes}`;
  link.querySelector('span').textContent = label;
  link.setAttribute('aria-label', `${label}，前往 GitHub 为 ${card.querySelector('h3').textContent.trim()} 点赞`);
}

function buildCard(project) {
  const card = template.content.firstElementChild.cloneNode(true);
  const url = issueLink(project.number);
  card.dataset.category = project.category;
  card.dataset.author = project.author;
  card.dataset.keywords = [project.title, project.summary, project.category, ...project.tags].join(' ');
  card.dataset.issue = String(project.number);

  const media = card.querySelector('.card-media');
  if (project.cover) {
    media.href = project.cover;
    media.querySelector('img').alt = `${project.title}的项目截图`;
    media.querySelector('img').src = project.cover;
  } else {
    media.remove();
  }

  card.querySelector('.category').textContent = project.category;
  const authorLink = card.querySelector('.author-link');
  authorLink.href = catalogLink({ author: project.author });
  authorLink.textContent = `@${project.author}`;
  const title = card.querySelector('h3 a');
  title.href = url;
  title.textContent = project.title;
  card.querySelector('.description').textContent = project.summary;
  const tags = card.querySelector('.tags');
  for (const value of project.tags) {
    const tag = document.createElement('li');
    tag.textContent = value;
    tags.append(tag);
  }
  tags.hidden = !project.tags.length;

  card.querySelector('.details-link').href = url;
  const file = card.querySelector('.attachment-link');
  const attachment = project.attachment || project.projectUrl;
  if (attachment) {
    file.href = attachment;
    file.hidden = false;
    if (!project.attachment) file.textContent = '项目链接';
  }
  card.querySelector('.like-link').href = url;
  setLikeCount(card, project.likes);
  return card;
}

function authorDirectory(cards, terms) {
  const contributors = new Map();
  for (const card of cards) {
    const login = card.dataset.author;
    if (!login) continue;
    const key = normalize(login);
    const contributor = contributors.get(key) || { login, projects: 0 };
    contributor.projects += 1;
    contributors.set(key, contributor);
  }

  const people = [...contributors.values()]
    .filter(({ login }) => terms.every((term) => normalize(`@${login}`).includes(term)))
    .sort((a, b) => a.login.localeCompare(b.login));
  authorGrid.replaceChildren();
  for (const person of people) {
    const link = document.createElement('a');
    link.className = 'author-card';
    link.href = catalogLink({ author: person.login });
    const name = document.createElement('strong');
    name.textContent = `@${person.login}`;
    const detail = document.createElement('span');
    detail.textContent = `${person.projects} 个项目`;
    link.append(name, detail);
    authorGrid.append(link);
  }
  return people.length;
}

function renderCategoryButtons() {
  const activeCategory = document.activeElement?.dataset.category;
  const categories = new Set([...bundledCards, ...communityCards]
    .filter((card) => !authorKey || normalize(card.dataset.author) === authorKey)
    .map((card) => card.dataset.category).filter(Boolean));
  filters.replaceChildren();
  for (const value of ['', ...categories]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.category = value;
    button.textContent = value || '全部分类';
    button.setAttribute('aria-controls', 'project-results');
    filters.append(button);
    if (activeCategory === value) button.focus();
  }
}

function render() {
  const terms = normalize(search.value).split(/\s+/u).filter(Boolean);
  const cards = [...bundledCards, ...communityCards];
  let results = 0;

  if (authorsView) {
    results = authorDirectory(cards, terms);
  } else {
    for (const card of cards) {
      const matchesAuthor = !authorKey || normalize(card.dataset.author) === authorKey;
      const matchesCategory = !category || card.dataset.category === category;
      const keywords = normalize(`${card.dataset.keywords} @${card.dataset.author}`);
      const matches = matchesAuthor && matchesCategory && terms.every((term) => keywords.includes(term));
      if (matches) results += 1;
      card.hidden = !matches || results > displayLimit;
    }

    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.category === category));
    }
  }

  pagination.hidden = authorsView || results <= displayLimit;
  count.textContent = pagination.hidden
    ? `${results} ${authorsView ? '位作者' : '个项目'}`
    : `共 ${results} 个项目，已显示 ${displayLimit} 个`;
  empty.hidden = results > 0 || loading || !feedChecked;
  empty.querySelector('p').textContent = authorsView ? '没有找到符合条件的作者。' : '没有找到符合条件的项目。';
  empty.querySelector('button').hidden = !search.value && !category;

  const url = new URL(window.location.href);
  for (const [name, value] of [['q', search.value.trim()], ['category', category]]) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  if (url.href !== window.location.href) window.history.replaceState(null, '', url);
}

async function refreshLikes() {
  try {
    const projects = await readPublishedProjects();
    for (const card of [...bundledCards, ...communityCards]) {
      const likes = projects.get(Number(card.dataset.issue))?.likes;
      if (likes != null && !openedLikeLinks.has(card)) setLikeCount(card, likes);
    }
  } catch {
    // The published list and its last known counts are already visible.
  }
}

async function refreshCommunity() {
  if (loading) return;
  loading = true;
  retry.hidden = true;
  if (!feedChecked) {
    status.textContent = '正在加载社区投稿…';
    status.hidden = false;
  }

  try {
    const snapshot = await readProjectSnapshot().catch(() => null);
    const projects = snapshot || await readPublishedProjects();
    for (const card of bundledCards) {
      const number = Number(card.dataset.issue);
      setLikeCount(card, projects.get(number)?.likes ?? null);
      projects.delete(number);
    }

    for (const card of communityCards) card.remove();
    communityCards = [...projects.values()].map(buildCard);
    cardGrid.append(...communityCards);
    renderCategoryButtons();
    feedChecked = true;
    status.hidden = true;
    if (snapshot) void refreshLikes();
  } catch {
    status.textContent = '暂时无法加载社区投稿，可继续浏览已显示的项目。';
    status.hidden = false;
    retry.hidden = false;
  } finally {
    loading = false;
    render();
  }
}

const browse = document.querySelector('.catalog-nav');
const allLink = browse.querySelector('[data-browse="projects"]');
const authorsLink = browse.querySelector('[data-browse="authors"]');
allLink.href = catalogLink();
authorsLink.href = catalogLink({ view: 'authors' });
if (!authorKey) (authorsView ? authorsLink : allLink).setAttribute('aria-current', 'page');
browse.hidden = false;

const heading = document.querySelector('#catalog-title');
const profileLink = document.querySelector('.profile-link');
if (authorKey) {
  heading.textContent = `@${author} 的项目`;
  profileLink.href = `https://github.com/${encodeURIComponent(author)}`;
  profileLink.hidden = false;
} else if (authorsView) {
  heading.textContent = '项目作者';
  search.placeholder = '搜索 GitHub 用户名';
  form.querySelector('label').textContent = '搜索项目作者';
  search.setAttribute('aria-controls', 'author-results');
}

form.addEventListener('submit', (event) => event.preventDefault());
search.addEventListener('input', () => {
  displayLimit = projectsPerPage;
  render();
});
filters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-category]');
  if (!button) return;
  category = button.dataset.category;
  displayLimit = projectsPerPage;
  render();
});
document.querySelector('[data-reset]').addEventListener('click', () => {
  search.value = '';
  category = '';
  displayLimit = projectsPerPage;
  render();
  search.focus();
});
pagination.querySelector('button').addEventListener('click', () => {
  displayLimit += projectsPerPage;
  render();
});
retry.addEventListener('click', refreshCommunity);
cardGrid.addEventListener('click', (event) => {
  const link = event.target.closest('.like-link');
  if (!link) return;
  likeCard = link.closest('.card');
  openedLikeLinks.add(likeCard);
});
window.addEventListener('focus', async () => {
  const card = likeCard;
  if (!card) return;
  likeCard = null;
  try {
    const likes = await readIssueLikes(Number(card.dataset.issue));
    if (likes != null) setLikeCount(card, likes);
  } catch {
    // Keep the previous count when GitHub is unavailable.
  }
});

form.hidden = false;
filters.hidden = authorsView;
cardGrid.hidden = authorsView;
authorGrid.hidden = !authorsView;
renderCategoryButtons();
render();
refreshCommunity();
