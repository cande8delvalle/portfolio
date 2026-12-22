// Punto de entrada: arma cada parte del sitio en orden.

import { initViewer } from './viewer.js';
import { initCards } from './cards.js';
import { initScene } from './scene.js';
import { initCursor } from './cursor.js';
import { initReveal } from './reveal.js';

const viewer = initViewer();
initCards((index, card) => viewer.open(index, card));

// La escena va antes que los títulos: fija la portada y desplaza lo que viene debajo.
const scene = initScene();
initCursor();
initReveal();

// "Proyectos" / "Ver proyectos": llevan al final de la escena animada
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href="#proyectos"]');
  if (link && scene.goToProjects()) e.preventDefault();
});
