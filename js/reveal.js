// Títulos [data-reveal]: pasan de borrosos a nítidos al entrar en pantalla.
// Si GSAP no carga o se pide menos movimiento, los títulos se ven normales.

import { $$, hasGsap, hasScrollTrigger } from './dom.js';

export function initReveal() {
  const root = document.documentElement;

  if (!hasGsap || !hasScrollTrigger) {
    root.classList.remove('reveal-ready');
    return;
  }

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    $$('[data-reveal]').forEach((title) => {
      gsap.fromTo(title,
        { opacity: 0, filter: 'blur(14px)', y: 22 },
        {
          opacity: 1, filter: 'blur(0px)', y: 0,
          duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: title, start: 'top 88%', once: true },
          onComplete: () => { title.classList.add('revealed'); gsap.set(title, { clearProps: 'all' }); },
        });
    });
  });

  // Con "reducir movimiento" no se anima y los títulos quedan visibles.
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    root.classList.remove('reveal-ready');
  }
}
