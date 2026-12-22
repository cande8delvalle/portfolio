// Círculo "ver" que sigue al mouse sobre las cartas.
// Solo con mouse (no táctil), pantalla ancha y sin "reducir movimiento".

import { $, cards, hasGsap } from './dom.js';

const FINE_POINTER = '(hover: hover) and (pointer: fine) and (min-width: 900px) and (prefers-reduced-motion: no-preference)';

export function initCursor() {
  if (!hasGsap) return;

  gsap.matchMedia().add(FINE_POINTER, () => {
    const cursor = $('.cursor');
    const moveX = gsap.quickTo(cursor, 'x', { duration: 0.3, ease: 'power3' });
    const moveY = gsap.quickTo(cursor, 'y', { duration: 0.3, ease: 'power3' });
    gsap.set(cursor, { scale: 0 });
    document.documentElement.classList.add('has-cursor');

    const follow = (e) => { moveX(e.clientX); moveY(e.clientY); };
    const show = (e) => {
      if (gsap.getProperty(cursor, 'scale') < 0.05) gsap.set(cursor, { x: e.clientX, y: e.clientY });
      gsap.to(cursor, { scale: 1, duration: 0.3, ease: 'back.out(2)', overwrite: true });
    };
    const hide = () => gsap.to(cursor, { scale: 0, duration: 0.2, overwrite: true });

    window.addEventListener('mousemove', follow);
    cards.forEach((card) => {
      card.addEventListener('mouseenter', show);
      card.addEventListener('mouseleave', hide);
    });

    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('mousemove', follow);
      cards.forEach((card) => {
        card.removeEventListener('mouseenter', show);
        card.removeEventListener('mouseleave', hide);
      });
    };
  });
}
