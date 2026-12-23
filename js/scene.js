// Escena de la portada: con el scroll, las cartas pasan de abanico a mazo y
// de mazo a escalera a la derecha (ida y vuelta). Solo en escritorio y sin
// "reducir movimiento"; en el resto queda la columna de cartas del CSS base.

import { $, stage, cards, hasScrollTrigger, prefersReducedMotion } from './dom.js';

const DESKTOP = '(min-width: 900px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)';
const STAIR_ROTATIONS = [-3, 2, -2, 3, -2, 2];

let sceneTrigger = null;   // ScrollTrigger activo (null si no hay escena animada)

export function initScene() {
  if (hasScrollTrigger) {
    gsap.matchMedia().add(DESKTOP, buildScene);
  }
  return { goToProjects };
}

// Lleva el scroll al final de la escena (cartas en escalera + panel de proyectos).
// Devuelve false si no hay escena animada: ahí el enlace #proyectos funciona normal.
function goToProjects(behavior) {
  if (!sceneTrigger) return false;
  history.replaceState(null, '', '#proyectos');
  window.scrollTo({ top: sceneTrigger.end, behavior: behavior || (prefersReducedMotion() ? 'auto' : 'smooth') });
  return true;
}

function buildScene() {
  stage.classList.add('is-anim');
  document.documentElement.classList.add('scene-on');

  const heroText = $('.hero-text', stage);
  const info = $('.stage-info', stage);
  const width = () => stage.clientWidth;
  const height = () => stage.clientHeight;

  // Posiciones de las cartas (relativas al centro horizontal de la escena).
  // "mid" es el centro del grupo, así sirve para cualquier cantidad de cartas.
  const mid = (cards.length - 1) / 2;
  const fan = (i) => ({
    x: (i - mid) * Math.min(140, width() * 0.13),
    y: height() * 0.7 + Math.abs(i - mid) * 14,
    rotation: (i - mid) * 6,
  });
  const pile = (i) => ({ x: (i - mid) * 3, y: height() * 0.62 - i * 2, rotation: (i - mid) * 1.2 });
  const stairs = (i) => ({
    x: width() * 0.26 + (i - mid) * Math.min(58, width() * 0.058),
    y: height() * 0.5 + (i - mid) * 34,
    rotation: STAIR_ROTATIONS[i % STAIR_ROTATIONS.length],
  });
  const at = (pose, prop) => (i) => pose(i)[prop];
  const poseVars = (pose) => ({ x: at(pose, 'x'), y: at(pose, 'y'), rotation: at(pose, 'rotation') });

  gsap.set(cards, { xPercent: -50, yPercent: -50 });
  gsap.set(info, { yPercent: -50, autoAlpha: 0 });

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: stage,
      start: 'top top',
      end: () => '+=' + Math.round(window.innerHeight * 1.9),
      pin: true,
      scrub: 0.4,
      // Al llegar al tope o al final se fuerza el estado exacto, sin esperar al suavizado
      onLeaveBack: () => timeline.progress(0),
      onLeave: () => timeline.progress(1),
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  // Las fases se solapan para que siempre haya algo en movimiento a la vista.
  // (Sin filtros de desenfoque sobre bloques grandes: pueden dejar la pantalla sin pintar.)
  timeline
    // 1) el abanico se junta en un mazo y el título se va
    .fromTo(cards, poseVars(fan), { ...poseVars(pile), duration: 0.8, ease: 'power2.inOut' }, 0)
    .to(heroText, { autoAlpha: 0, y: -60, duration: 0.6 }, 0.2)
    // 2) el mazo baja y se abre en escalera a la derecha
    .fromTo(cards, poseVars(pile), { ...poseVars(stairs), duration: 1.2, ease: 'power2.inOut', immediateRender: false }, 0.8)
    // 3) aparece el panel de proyectos a la izquierda (el título entra de borroso a nítido)
    .fromTo(info,
      { autoAlpha: 0, x: -40 },
      { autoAlpha: 1, x: 0, duration: 0.8, immediateRender: false }, 1.3)
    .fromTo($('h2', info),
      { filter: 'blur(12px)' },
      { filter: 'blur(0px)', duration: 0.8, immediateRender: false }, 1.3);

  sceneTrigger = timeline.scrollTrigger;

  // Enlace directo a #proyectos: esperar a que el layout esté listo
  if (location.hash === '#proyectos') {
    requestAnimationFrame(() => goToProjects('auto'));
  }

  // Al salir del modo escritorio se deshace todo
  return () => {
    stage.classList.remove('is-anim');
    document.documentElement.classList.remove('scene-on');
    sceneTrigger = null;
  };
}
