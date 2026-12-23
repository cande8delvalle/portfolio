// Vista de caso a pantalla completa: la carta viaja hasta el detalle (Flip),
// con anterior / siguiente, contador, cerrar, Esc, flechas y foco de teclado.

import { $, page, cards, cases, hasFlip, motionOK } from './dom.js';

const viewer = $('#viewer');
const body = $('#v-body');
const counter = $('#v-count');
const closeBtn = $('#v-close');

let openIndex = -1;   // caso abierto (-1 = cerrado)
let opener = null;    // elemento que abrió el visor, para devolverle el foco

/* ---------- Mostrar / ocultar ---------- */

function show(index, fromEl) {
  const card = cards[index];
  body.innerHTML = cases[index].innerHTML;

  const visual = $('.case-visual', body);
  copyColors(card, visual);
  placeCard(card, visual, fromEl);

  counter.textContent = `Proyecto ${index + 1} / ${cases.length}`;
  viewer.scrollTop = 0;
  viewer.classList.add('open');
  viewer.setAttribute('aria-hidden', 'false');
  page.inert = true;
  openIndex = index;

  closeBtn.focus({ preventScroll: true });
  revealCaseText();
}

function hide() {
  viewer.classList.remove('open');
  viewer.setAttribute('aria-hidden', 'true');
  page.inert = false;
  document.dispatchEvent(new Event('viewer-closed'));
  openIndex = -1;
  if (opener) { opener.focus({ preventScroll: true }); opener = null; }
}

/* ---------- Carta dentro del detalle ---------- */

// Copia la cara de la carta dentro del recuadro. Si se abrió con un clic,
// Flip la anima desde el elemento clicado (carta o gajo) hasta el recuadro.
function placeCard(card, visual, fromEl) {
  const face = $('.face', card).cloneNode(true);
  copyColors(card, face);

  const origin = fromEl ? (fromEl.classList.contains('card') ? $('.face', fromEl) : fromEl) : null;
  const from = origin ? origin.getBoundingClientRect() : null;
  const canFlip = from && from.width > 0 && hasFlip && motionOK();
  if (!canFlip) {
    face.removeAttribute('style');
    visual.appendChild(face);
    return;
  }

  Object.assign(face.style, {
    position: 'fixed', left: `${from.left}px`, top: `${from.top}px`,
    width: `${from.width}px`, height: `${from.height}px`, margin: '0', zIndex: 60,
  });
  document.body.appendChild(face);
  const state = Flip.getState(face);

  ['position', 'left', 'top', 'width', 'height', 'margin', 'zIndex'].forEach((p) => { face.style[p] = ''; });
  visual.appendChild(face);
  Flip.from(state, { duration: 0.75, ease: 'power3.inOut', scale: false });
}

function revealCaseText() {
  if (!motionOK()) return;
  gsap.from(body.querySelectorAll('.case-head > div:first-child > *, .points li, .links'), {
    opacity: 0, y: 24, filter: 'blur(10px)',
    duration: 0.8, stagger: 0.07, delay: 0.25, ease: 'power3.out', clearProps: 'all',
  });
}

/* ---------- Navegación (con historial: el botón "atrás" cierra) ---------- */

function open(index, fromCard) {
  const hash = '#' + cases[index].id;
  if (location.hash !== hash) history.pushState(null, '', hash);
  if (openIndex < 0) opener = fromCard || null;
  show(index, openIndex < 0 ? fromCard : null);
}

function close() {
  if (openIndex < 0) return;
  hide();
  history.replaceState(null, '', '#inicio');
}

function step(delta) {
  open((openIndex + delta + cases.length) % cases.length);
}

// Abre o cierra según el hash actual (enlace directo, botón "atrás").
function route() {
  const index = cases.findIndex((c) => '#' + c.id === location.hash);
  if (index >= 0) show(index, false);
  else if (openIndex >= 0) hide();
}

export function initViewer() {
  closeBtn.addEventListener('click', close);
  $('#v-back').addEventListener('click', close);
  $('#v-prev').addEventListener('click', () => step(-1));
  $('#v-next').addEventListener('click', () => step(1));

  document.addEventListener('keydown', (e) => {
    if (openIndex < 0) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  window.addEventListener('popstate', route);
  route();

  return { open };
}

// Copia solo los colores de la carta (no su posición ni rotación, que mueve GSAP).
function copyColors(card, target) {
  ['--c-bg', '--c-fg'].forEach((name) => target.style.setProperty(name, card.style.getPropertyValue(name)));
}
