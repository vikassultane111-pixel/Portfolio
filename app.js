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

// The topic lists are part of the HTML and stay readable without scripts.
const controls = document.querySelector('.explore-controls');
const choices = [...controls.querySelectorAll('[data-filter]')];
const field = document.querySelector('#skill-search');
const clear = controls.querySelector('.skill-search button');
const summary = document.querySelector('#match-count');
const empty = document.querySelector('.no-matches');
const grid = document.querySelector('#skill-groups');
const topicDialog = document.querySelector('#topic-detail');
const content = topicDialog.querySelector('.topic-content');
const categories = {skills:'Security', tools:'Tools & platforms', standards:'Standards & documentation'};
const normal = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const topics = [...grid.querySelectorAll('.topic')].map(card => {
  const button = card.querySelector('[data-topic]');
  const body = card.querySelector('.topic-body');
  const heading = body.querySelector('h3').textContent;
  const section = card.dataset.section;
  const key = normal([card.dataset.label, card.dataset.terms, button.textContent, heading].join(' '));
  const terms = [...body.querySelectorAll('li,.related-tools span')].map(li => ({
    text:li.textContent, key:normal([key,li.textContent,li.dataset.terms].join(' '))
  }));
  const hit = document.createElement('p');
  hit.className = 'match-description';
  card.append(hit);
  const badge = document.createElement('div');
  badge.className = 'result-category';
  badge.textContent = categories[section];
  card.prepend(badge);
  button.addEventListener('click', () => {
    topicDialog.querySelector('#topic-title').textContent = heading;
    topicDialog.querySelector('#topic-category').textContent = categories[section];
    const copy = body.cloneNode(true);
    copy.querySelector('h3').remove();
    content.replaceChildren(...copy.childNodes);
    topicDialog.showModal();
    topicDialog.scrollTop = 0;
  });
  return {card, heading, section, key, terms, hit};
});
let current = 'skills';
function displaySkills(){
  const query = normal(field.value);
  const searching = Boolean(query);
  const words = query.split(' ');
  const matches = text => words.every(word => word.length <= 3 ?
    text.split(' ').some(part => part.startsWith(word)) :
    text.includes(word) || text.replaceAll(' ','').includes(word));
  grid.dataset.view = searching ? 'search' : current;
  choices.forEach(choice => choice.setAttribute('aria-pressed', String(!searching && current === choice.dataset.filter)));
  clear.hidden = !field.value;
  controls.querySelector('kbd').hidden = !clear.hidden;
  let count = 0;
  for(const {card,heading,section,key,terms,hit} of topics){
    const found = searching ? terms.filter(item => matches(item.key)) : [];
    card.hidden = searching ? !found.length : section !== current;
    if(card.hidden) continue;
    count++;
    if(searching) hit.textContent = matches(key) ? heading : found.slice(0,3).map(item=>item.text).join(' · ');
  }
  empty.hidden = count > 0;
  summary.textContent = searching ? (count ? count + (count === 1 ? ' matching topic' : ' matching topics') : 'No matching topics') : '';
  markSection();
}
function clearSearch(){
  field.value = '';
  displaySkills();
  field.focus({preventScroll:true});
}
choices.forEach(button=>button.addEventListener('click',()=>{
  current=button.dataset.filter;
  field.value='';
  displaySkills();
}));
field.addEventListener('input',displaySkills);
clear.addEventListener('click',clearSearch);
empty.querySelector('button').addEventListener('click',clearSearch);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && event.target===field && field.value) clearSearch();
  if(event.key!=='/' || event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]') ||
     event.target.matches('input,textarea,[contenteditable]')) return;
  event.preventDefault();
  showMenu(false);
  document.getElementById('skills').scrollIntoView({block:'start'});
  field.focus({preventScroll:true});
});
displaySkills();
controls.hidden=false;

// Let a reader open the relevant project from a topic and return to it on close.
document.addEventListener('click',event=>{
  const opener = event.target.closest('[data-open]');
  if(!opener) return;
  const dialog = document.getElementById(opener.dataset.open);
  dialog.showModal();
  dialog.scrollTop = 0;
});
topicDialog.addEventListener('click',event=>{
  if(event.target.closest('a[href="#experience"]')) topicDialog.close();
});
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
