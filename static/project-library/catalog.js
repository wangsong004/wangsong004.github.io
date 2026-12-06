const form = document.querySelector('.search');
const search = document.querySelector('#project-search');
const filters = document.querySelector('.filters');
const buttons = [...filters.querySelectorAll('button')];
const cards = [...document.querySelectorAll('.card')];
const count = document.querySelector('.result-count');
const empty = document.querySelector('.empty');

const normalize = (value) => value.normalize('NFKC').toLowerCase().trim();
const searchIndex = cards.map((card) => ({ card, keywords: normalize(card.dataset.keywords) }));
const url = new URL(window.location.href);
const requestedCategory = url.searchParams.get('category') ?? '';
let category = buttons.some((button) => button.dataset.category === requestedCategory)
  ? requestedCategory : '';
search.value = url.searchParams.get('q') ?? '';

function render() {
  const terms = normalize(search.value).split(/\s+/u).filter(Boolean);
  let shown = 0;

  for (const { card, keywords } of searchIndex) {
    const matchesCategory = !category || card.dataset.category === category;
    card.hidden = !(matchesCategory && terms.every((term) => keywords.includes(term)));
    if (!card.hidden) shown += 1;
  }

  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.category === category));
  }

  count.textContent = `${shown} 个项目`;
  empty.hidden = shown > 0;

  const currentUrl = new URL(window.location.href);
  for (const [name, value] of [['q', search.value.trim()], ['category', category]]) {
    if (value) currentUrl.searchParams.set(name, value);
    else currentUrl.searchParams.delete(name);
  }
  if (currentUrl.href !== window.location.href) {
    window.history.replaceState(null, '', currentUrl);
  }
}

form.addEventListener('submit', (event) => event.preventDefault());
search.addEventListener('input', render);

for (const button of buttons) {
  button.addEventListener('click', () => {
    category = button.dataset.category;
    render();
  });
}

document.querySelector('[data-reset]').addEventListener('click', () => {
  search.value = '';
  category = '';
  render();
  search.focus();
});

form.hidden = false;
filters.hidden = false;
render();
