// Elementos compartidos y chequeos de capacidades (GSAP, movimiento reducido).

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const page = $('.page');
export const stage = $('.stage');
export const cards = $$('.card');   // las 5 cartas, en el orden de los casos
export const cases = $$('.case');   // un caso por carta

// GSAP llega desde un CDN: si no cargó, el sitio funciona igual sin animaciones.
export const hasGsap = typeof window.gsap !== 'undefined';
export const hasScrollTrigger = hasGsap && Boolean(window.ScrollTrigger);
export const hasFlip = hasGsap && Boolean(window.Flip);

if (hasGsap) {
  gsap.registerPlugin(...[window.ScrollTrigger, window.Flip].filter(Boolean));
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const motionOK = () => hasGsap && !prefersReducedMotion();
