// Lista de proyectos (cartas): cada una abre el detalle. Es lo que se ve en
// celular, con "reducir movimiento" o si GSAP no carga; en escritorio la
// reemplaza el abanico.

import { cards } from './dom.js';

export function initCards(onOpen) {
  cards.forEach((card, i) => card.addEventListener('click', () => onOpen(i, card)));
}
