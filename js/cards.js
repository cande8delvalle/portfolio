// Cartas: carta activa (panel "ahora" + puntitos) y apertura del detalle.

import { $, cards, cases } from './dom.js';

export function initCards(onOpen) {
  const dotsBox = $('.dots');
  const title = $('#now-title');
  const stack = $('#now-stack');

  const dots = cards.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.tabIndex = -1;
    dot.setAttribute('aria-label', `Proyecto ${i + 1}`);
    dot.addEventListener('click', () => select(i));
    dotsBox.appendChild(dot);
    return dot;
  });

  function select(index) {
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    title.textContent = cases[index].dataset.title;
    stack.textContent = cases[index].dataset.stack;
  }

  cards.forEach((card, i) => {
    card.addEventListener('mouseenter', () => select(i));
    card.addEventListener('focus', () => select(i));
    card.addEventListener('click', () => onOpen(i, card));
  });

  select(0);
}
