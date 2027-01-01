const root = document.documentElement;
const bar = document.querySelector('.topbar');
const mode = document.querySelector('.mode');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
const names = [...nav.querySelectorAll('a')];
const sections = names.map(a => document.querySelector(a.hash));

function updateTheme() {
  const dark = root.dataset.theme === 'dark';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  mode.setAttribute('aria-label', label);
  mode.title = label;
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0d1524' : '#ffffff';
}
mode.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('vs-color-scheme', next); } catch {}
  updateTheme();
});
updateTheme();

function showMenu(open) {
  const label = open ? 'Close navigation' : 'Open navigation';
  nav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', label);
  menuToggle.querySelector('use').setAttribute('href', open ? '#cross' : '#menu');
}
menuToggle.addEventListener('click', event => {
  const opening = !nav.classList.contains('open');
  showMenu(opening);
  if (opening && event.detail === 0) names[0].focus();
});
document.addEventListener('click', event => {
  if (nav.classList.contains('open') && (!bar.contains(event.target) || event.target.closest('a'))) showMenu(false);
});
document.addEventListener('focusin', event => {
  if (nav.classList.contains('open') && !bar.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menuToggle.focus();
  }
});
matchMedia('(max-width: 54rem)').addEventListener('change', () => showMenu(false));

let active = -1;
function markSection() {
  const line = bar.offsetHeight + window.innerHeight * .25;
  const atEnd = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 5;
  const index = atEnd ? sections.length - 1 : Math.max(0, sections.findLastIndex(s => s.getBoundingClientRect().top <= line));
  if (index === active) return;
  active = index;
  names.forEach((a, i) => i === index ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
}
window.addEventListener('scroll', markSection, {passive:true});
window.addEventListener('resize', markSection);
window.addEventListener('pageshow', markSection);
markSection();

// Both sets remain visible when JavaScript is unavailable.
const projectFilters = document.querySelector('.project-filters');
const projectGroups = document.querySelectorAll('#apps, #studies');
projectFilters.hidden = false;
projectFilters.addEventListener('click', event => {
  const choice = event.target.closest('button[data-kind]');
  if (!choice) return;
  const kind = choice.dataset.kind;
  for (const button of projectFilters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === choice));
  }
  let count = 0;
  for (const group of projectGroups) {
    group.hidden = kind !== 'all' && kind !== group.id;
    if (!group.hidden) count += group.children.length;
  }
  document.getElementById('projects-status').textContent = count + ' projects shown for ' + choice.textContent;
  markSection();
});

// All entries live in the HTML. Browsing, filtering and search are enhancements.
const choices = document.querySelector('.skill-choices');
const filters = [...choices.querySelectorAll('[data-filter]')];
const skillField = document.querySelector('#skill-search');
const clearSearch = document.querySelector('.skill-search button');
const resultsLabel = document.querySelector('#match-count');
const emptyResults = document.querySelector('.no-matches');
const toggleView = document.querySelector('#toggle-skills');
const skillGrid = document.querySelector('#skill-groups');
const skillBrowser = document.querySelector('.skill-browser');
const sidebar = document.querySelector('.skill-sidebar');
const topics = sidebar.querySelector('.topic-list');
const picker = sidebar.querySelector('select');
const pickerIcon = sidebar.querySelector('.topic-select use');
const selected = new Map();
let activeFilter = filters[0].dataset.filter;
let viewAll = false;

const normalized = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function searchMatcher(value) {
  const terms = normalized(value).split(' ');
  return content => {
    const words = content.split(' ');
    // Keep short abbreviations at the start of words, e.g. Git vs digital.
    return terms.every(term => term.length <= 3
      ? words.some(word => word.startsWith(term))
      : content.includes(term) || content.replaceAll(' ', '').includes(term));
  };
}
const categories = [...skillGrid.querySelectorAll('article')].map((element, index) => {
  const {section, label, terms} = element.dataset;
  const heading = element.querySelector('h3');
  const title = normalized([heading.textContent, terms].join(' '));
  const items = [...element.querySelectorAll('li')].map(li => ({
    li, text: normalized([title, li.textContent, li.dataset.terms].join(' '))
  }));
  const button = document.createElement('button');
  const icon = heading.querySelector('svg');
  button.type = 'button';
  button.append(icon.cloneNode(true), document.createTextNode(label));
  button.setAttribute('aria-controls', 'skill-groups');
  button.addEventListener('click', () => chooseTopic(index));
  topics.append(button);
  if (!selected.has(section)) selected.set(section, index);
  return {element, section, label, index, items, button, icon: icon.querySelector('use').getAttribute('href')};
});
function chooseTopic(index) {
  selected.set(activeFilter, index);
  showSkills();
}
function populatePicker() {
  const options = categories.filter(c => c.section === activeFilter)
    .map(c => new Option(c.label, c.index));
  picker.replaceChildren(...options);
}
function showSkills() {
  const query = normalized(skillField.value);
  const searching = Boolean(query);
  const showingOne = !searching && !viewAll;
  const matches = searchMatcher(query);
  const current = selected.get(activeFilter);
  choices.hidden = searching;
  clearSearch.hidden = !skillField.value;
  sidebar.hidden = !showingOne;
  skillBrowser.classList.toggle('browse', showingOne);
  skillBrowser.classList.toggle('results', searching);
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === activeFilter)));
  toggleView.hidden = searching;
  toggleView.querySelector('span').textContent = viewAll ? 'By topic' : 'View all';
  toggleView.querySelector('use').setAttribute('href', viewAll ? '#split' : '#rows');
  picker.value = String(current);
  pickerIcon.setAttribute('href', categories[current].icon);
  let total = 0, groupCount = 0;
  for (const {section, element, index, button, items} of categories) {
    const inFilter = section === activeFilter;
    button.hidden = !inFilter;
    button.setAttribute('aria-pressed', String(current === index));
    let count = 0;
    for (const {li, text} of items) {
      li.hidden = searching && !matches(text);
      if (!li.hidden) count++;
    }
    const visible = searching ? count > 0 : inFilter && (viewAll || index === current);
    element.hidden = !visible;
    if (visible) {
      groupCount++;
      total += count;
    }
  }
  emptyResults.hidden = total > 0;
  skillBrowser.hidden = total === 0;
  skillBrowser.classList.toggle('single-result', groupCount === 1);
  resultsLabel.textContent = searching
    ? (total ? total + (total === 1 ? ' match in ' : ' matches in ') + groupCount +
        (groupCount === 1 ? ' topic' : ' topics') : 'No matching skills or tools')
    : '';
  markSection();
}
function resetSearch() {
  skillField.value = '';
  showSkills();
  skillField.focus({preventScroll: true});
}
picker.addEventListener('change', () => chooseTopic(Number(picker.value)));
skillField.addEventListener('input', showSkills);
clearSearch.addEventListener('click', resetSearch);
emptyResults.querySelector('button').addEventListener('click', resetSearch);
for (const filter of filters) {
  filter.addEventListener('click', () => {
    activeFilter = filter.dataset.filter;
    populatePicker();
    showSkills();
  });
}
toggleView.addEventListener('click', () => {
  viewAll = !viewAll;
  showSkills();
});
topics.addEventListener('keydown', event => {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const shown = categories.filter(c => c.section === activeFilter);
  const current = shown.findIndex(c => c.button === event.target);
  const to = {ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: shown.length - 1};
  const target = shown[(to[event.key] + shown.length) % shown.length];
  target.button.focus();
  chooseTopic(target.index);
});
populatePicker();
showSkills();
document.querySelector('.skill-search').hidden = false;
document.querySelector('.filters').hidden = false;

for (const button of document.querySelectorAll('[data-open]')) {
  const dialog = document.getElementById(button.dataset.open);
  button.addEventListener('click', () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}
for (const dialog of document.querySelectorAll('.project-dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close();
  });
}

const copy = document.querySelector('.copy');
const email = document.querySelector('.email');
const copyStatus = document.querySelector('.copy-status');
let reset;
copy.addEventListener('click', async () => {
  clearTimeout(reset);
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    copy.querySelector('use').setAttribute('href', '#check');
    copyStatus.textContent = 'Email copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = 'Email selected. Use Copy to save it.';
  }
  reset = setTimeout(() => {
    copyStatus.textContent = '';
    copy.querySelector('use').setAttribute('href', '#copy');
  }, 2600);
});
document.getElementById('year').textContent = new Date().getFullYear();
