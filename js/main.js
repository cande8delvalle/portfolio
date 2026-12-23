// Punto de entrada: arma cada parte del sitio en orden.

import { initViewer } from './viewer.js';
import { initCards } from './cards.js';
import { initFan } from './fan.js';
import { initReveal } from './reveal.js';

const viewer = initViewer();
const open = (index, from) => viewer.open(index, from);

initCards(open);
initFan(open);
initReveal();

// Enlaces del menú. Con la portada fija por el scroll, el ancla normal frenaría a
// mitad de camino o dejaría el stack cortado por el menú, así que se calcula el destino:
//  - Proyectos: tope de la página (abanico abierto).
//  - Stack: la sección queda centrada en la pantalla, sin que el menú la tape.
const NAV_SPACE = 84;   // alto del menú flotante + aire

function destination(hash) {
  if (hash === '#inicio') return 0;
  if (hash === '#stack') {
    const stack = document.querySelector('#stack');
    const top = stack.getBoundingClientRect().top + window.scrollY;
    const centered = top + stack.offsetHeight / 2 - window.innerHeight / 2;
    return Math.max(0, Math.min(centered, top - NAV_SPACE));
  }
  return null;
}

document.addEventListener('click', (e) => {
  const link = e.target.closest('nav a[href^="#"], .hero a[href^="#"]');
  if (!link) return;
  const target = destination(link.getAttribute('href'));
  if (target === null) return;
  e.preventDefault();
  history.replaceState(null, '', link.getAttribute('href'));
  window.scrollTo(0, target);   // salto directo, igual que "Sobre mí"
});

// Con la portada fija por el scroll, las posiciones dependen del alto de la página:
// se recalculan cuando carga todo (fuentes incluidas) y al volver con "atrás/adelante".
// Si se entra con #stack o #inicio, se va directo al lugar calculado.
history.scrollRestoration = 'manual';

function settle() {
  if (window.ScrollTrigger) ScrollTrigger.refresh();
  const target = destination(location.hash);
  if (target !== null) window.scrollTo(0, target);
}
if (document.readyState === 'complete') settle();
else window.addEventListener('load', settle);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => window.ScrollTrigger && ScrollTrigger.refresh());
window.addEventListener('pageshow', (e) => { if (e.persisted) settle(); });
