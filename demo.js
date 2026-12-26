const themeButton = document.querySelector('.theme');
function setTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  themeButton.querySelector('[data-icon="moon"]').hidden = dark;
  themeButton.querySelector('[data-icon="sun"]').hidden = !dark;
}
let savedTheme;
try { savedTheme = localStorage.getItem('q-commerce-demo-theme'); } catch {}
setTheme(savedTheme === 'dark' ? 'dark' : 'light');
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem('q-commerce-demo-theme', next); } catch {}
});

const carousel = document.querySelector('.hero');
if (carousel) {
  const slides = [...carousel.querySelectorAll('.slide')];
  const controls = carousel.querySelector('.slide-controls');
  const dots = [...controls.querySelectorAll('.dot')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let timer;
  let hovered = false;
  function schedule() {
    window.clearTimeout(timer);
    if (!reducedMotion.matches && !document.hidden && !hovered && !carousel.contains(document.activeElement)) {
      timer = window.setTimeout(() => show(current + 1), 3000);
    }
  }
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => { slide.hidden = position !== current; });
    dots.forEach((dot, position) => { dot.setAttribute('aria-pressed', String(position === current)); });
    schedule();
  }
  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    show(button.hasAttribute('data-step') ? current + Number(button.dataset.step) : Number(button.dataset.index));
  });
  carousel.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  carousel.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => window.setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);
  controls.hidden = false;
  schedule();
}

const catalog = document.querySelector('.catalog-panel');
if (catalog) {
  const form = catalog.querySelector('.catalog-query');
  const input = form.querySelector('input');
  const filters = catalog.querySelector('.filters');
  const buttons = [...filters.querySelectorAll('button')];
  const products = [...catalog.querySelectorAll('[data-listing]')];
  const count = catalog.querySelector('.count');
  const empty = catalog.querySelector('.empty');
  let group = 'all';
  const incoming = new URLSearchParams(location.search).get('q') ?? '';
  input.value = incoming.slice(0, 100);
  document.querySelector('#site-search').value = input.value;
  function update() {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let total = 0;
    for (const product of products) {
      const content = product.textContent.toLowerCase();
      const matches = (group === 'all' || group === product.dataset.listing) && words.every(word => content.includes(word));
      product.hidden = !matches;
      if (matches) total++;
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === group));
    count.textContent = total + (total === 1 ? ' sample listing' : ' sample listings');
    empty.hidden = total > 0;
  }
  form.addEventListener('submit', event => { event.preventDefault(); update(); });
  input.addEventListener('input', update);
  for (const button of buttons) button.addEventListener('click', () => { group = button.dataset.filter; update(); });
  for (const element of [form, filters, count]) element.hidden = false;
  update();
}
