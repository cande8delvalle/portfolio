const $ = (s, r = document) => r.querySelector(s);

const cases = [...document.querySelectorAll('.case')];
const fanCards = [...document.querySelectorAll('.fan .card')];
const deck = $('.deck');
const dotsBox = $('.dots');
const viewer = $('#viewer');
const vBody = $('#v-body');
let current = 0;     // proyecto activo en la sección Proyectos
let openIndex = -1;  // caso abierto en pantalla completa

/* ---------- Mazo de la sección Proyectos (clon de las cartas de la portada) ---------- */
deck.style.setProperty('--n', fanCards.length);
const deckCards = fanCards.map((card, i) => {
  const c = card.cloneNode(true);
  c.style.setProperty('--i', i);
  deck.appendChild(c);
  c.addEventListener('mouseenter', () => select(i));
  c.addEventListener('focus', () => select(i));
  c.addEventListener('click', () => openCase(i));
  return c;
});

const dots = fanCards.map((_, i) => {
  const d = document.createElement('button');
  d.type = 'button';
  d.className = 'dot';
  d.tabIndex = -1;
  d.addEventListener('click', () => select(i));
  dotsBox.appendChild(d);
  return d;
});

function select(i) {
  current = i;
  deckCards.forEach((c, k) => c.classList.toggle('active', k === i));
  dots.forEach((d, k) => d.classList.toggle('active', k === i));
  const data = cases[i].dataset;
  $('#now-title').textContent = data.title;
  $('#now-kind').textContent = data.kind;
  $('#now-stack').textContent = data.stack;
}
$('#now-open').addEventListener('click', (e) => { e.preventDefault(); openCase(current); });
select(0);

/* ---------- Portada: las cartas abren su caso ---------- */
fanCards.forEach((c, i) => c.addEventListener('click', () => openCase(i)));

/* ---------- Vista de caso ---------- */
function showCase(i) {
  const c = cases[i];
  vBody.innerHTML = c.innerHTML;
  const visual = $('.case-visual', vBody);
  visual.innerHTML = fanCards[i].innerHTML;
  visual.setAttribute('style', fanCards[i].getAttribute('style'));
  $('#v-count').textContent = `Caso ${i + 1} / ${cases.length}`;
  viewer.scrollTop = 0;
  viewer.classList.add('open');
  viewer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  openIndex = i;
}

function hideCase() {
  viewer.classList.remove('open');
  viewer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  openIndex = -1;
}

function openCase(i) {
  const hash = '#' + cases[i].id;
  if (location.hash !== hash) history.pushState(null, '', hash);
  showCase(i);
}

function closeCase() {
  if (openIndex < 0) return;
  hideCase();
  history.replaceState(null, '', '#proyectos');
}

function go(step) {
  openCase((openIndex + step + cases.length) % cases.length);
}

$('#v-close').addEventListener('click', closeCase);
$('#v-prev').addEventListener('click', () => go(-1));
$('#v-next').addEventListener('click', () => go(1));

document.addEventListener('keydown', (e) => {
  if (openIndex < 0) return;
  if (e.key === 'Escape') closeCase();
  if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'ArrowRight') go(1);
});

/* Botón "atrás" del navegador y enlaces directos (#caso-...) */
function route() {
  const i = cases.findIndex((c) => '#' + c.id === location.hash);
  if (i >= 0) showCase(i); else hideCase();
}
window.addEventListener('popstate', route);
route();
