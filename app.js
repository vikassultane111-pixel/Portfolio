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
  mode.setAttribute('aria-pressed', String(dark));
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
matchMedia('(max-width: 50rem)').addEventListener('change', () => showMenu(false));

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

const toggle = document.getElementById('tool-toggle');
const toolkit = document.getElementById('toolkit');
toggle.addEventListener('click', () => {
  toolkit.hidden = !toolkit.hidden;
  toggle.setAttribute('aria-expanded', String(!toolkit.hidden));
  if (!toolkit.hidden && toolkit.getBoundingClientRect().top >= innerHeight - 40) {
    toolkit.scrollIntoView({block:'start'});
  }
});

for (const button of document.querySelectorAll('[data-open]')) {
  const dialog = document.getElementById(button.dataset.open);
  button.addEventListener('click', () => dialog.showModal());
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
