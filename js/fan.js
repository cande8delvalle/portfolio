// Abanico de proyectos (SVG + GSAP): un gajo por proyecto.
//  - Al cargar se abre solo, gajo por gajo, con rebote.
//  - En escritorio la portada queda fija y, con el scroll, el abanico se va
//    cerrando; al terminar aparece "Mi stack". Al subir se vuelve a abrir.
//  - Al pasar el mouse por un gajo, sobresale: el abanico se corre a la izquierda
//    y aparece a la derecha su ficha. Al tocarlo la ficha queda fija y trae el
//    botón al detalle completo.
//  - Celular o "reducir movimiento": sin animación atada al scroll, abanico
//    abierto y la lista de proyectos debajo. Sin GSAP no se arma nada.

import { $, cards, cases, hasGsap, hasScrollTrigger, motionOK } from './dom.js';

const NS = 'http://www.w3.org/2000/svg';
const CX = 450, CY = 540;          // eje del abanico (donde giran los gajos)
const R = 420, R0 = 34;            // largo del gajo y radio del centro
const SPREAD = 150;                // grados que abarca el abanico abierto
const POP = 28;                    // cuánto sobresale un gajo al pasar el mouse
const TIP_W = 360, TIP_GAP = 40;  // ancho de la ficha y separación con el abanico
const LIVE_UNTIL = 0.06;           // el abanico responde mientras casi no se cerró
const WIDE = '(min-width: 900px) and (min-height: 640px)';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function svgEl(name, attrs, parent) {
  const el = document.createElementNS(NS, name);
  Object.entries(attrs || {}).forEach(([key, value]) => el.setAttribute(key, value));
  if (parent) parent.appendChild(el);
  return el;
}

// Punto a "r" del eje, en un ángulo medido desde la vertical
const pt = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.sin(a), CY - r * Math.cos(a)];
};
const xy = (p) => p.map((n) => n.toFixed(1)).join(' ');

// Gajo en forma de sector con el borde de arriba ondulado
function bladePath(half) {
  const waves = 4;
  let d = `M ${xy(pt(R0, -half))} L ${xy(pt(R, -half))}`;
  for (let k = 0; k < waves; k += 1) {
    const a0 = -half + (2 * half * k) / waves;
    const a1 = -half + (2 * half * (k + 1)) / waves;
    d += ` Q ${xy(pt(R + 24, (a0 + a1) / 2))} ${xy(pt(R, a1))}`;
  }
  return `${d} L ${xy(pt(R0, half))} Z`;
}

/* ---------- Dibujo ---------- */

function buildSvg() {
  const n = cases.length;
  const step = SPREAD / n;
  const half = step / 2 + 0.5;   // un poco de solape para que no queden rendijas

  const svg = svgEl('svg', {
    class: 'fan-svg', viewBox: '0 70 900 580', preserveAspectRatio: 'xMidYMid meet',
    role: 'group', 'aria-label': 'Abanico de proyectos',
  });

  const gajos = cases.map((item, i) => {
    // Mismos colores que la carta del proyecto (definidos en el HTML): así el detalle coincide con el gajo
    const bg = cards[i].style.getPropertyValue('--c-bg');
    const fg = cards[i].style.getPropertyValue('--c-fg');
    const gajo = svgEl('g', {
      class: 'gajo', role: 'button', tabindex: '-1',
      'aria-label': `Ver detalle: ${item.dataset.title}`,
    }, svg);
    const pop = svgEl('g', { class: 'gajo-pop' }, gajo);

    svgEl('path', { class: 'blade', d: bladePath(half), fill: bg }, pop);
    svgEl('path', { class: 'rod', d: `M ${xy(pt(R0 - 16, -half))} L ${xy(pt(R + 16, -half))}` }, pop);
    if (i === n - 1) {
      svgEl('path', { class: 'rod', d: `M ${xy(pt(R0 - 16, half))} L ${xy(pt(R + 16, half))}` }, pop);
    }

    // El texto se lee de izquierda a derecha: los gajos de la izquierda van al revés
    const open = -SPREAD / 2 + step * (i + 0.5);
    const turn = open < 0 ? 90 : -90;
    const [tx, ty] = pt(220, 0);
    const title = svgEl('text', {
      class: 'gajo-title', x: tx, y: ty, dy: '.35em', fill: fg,
      'text-anchor': 'middle', transform: `rotate(${turn} ${tx} ${ty})`,
    }, pop);
    title.textContent = item.dataset.title;

    const [nx, ny] = pt(409, 0);
    const num = svgEl('text', {
      class: 'gajo-num', x: nx, y: ny, dy: '.35em', fill: fg,
      'text-anchor': 'middle', transform: `rotate(${turn} ${nx} ${ny})`,
    }, pop);
    num.textContent = String(i + 1).padStart(2, '0');

    return { gajo, pop, open, closed: (i - (n - 1) / 2) * 1.6 };
  });

  // Borla que cuelga del eje + remache dorado
  const tassel = svgEl('g', { class: 'tassel' }, svg);
  svgEl('path', { class: 'cord', d: `M ${CX} ${CY} L ${CX} ${CY + 50}` }, tassel);
  svgEl('circle', { class: 'tassel-head', cx: CX, cy: CY + 58, r: 9 }, tassel);
  svgEl('rect', { class: 'tassel-band', x: CX - 8, y: CY + 66, width: 16, height: 5, rx: 2 }, tassel);
  [-9, -4.5, 0, 4.5, 9].forEach((dx) => {
    svgEl('path', { class: 'strand', d: `M ${CX + dx * 0.6} ${CY + 71} L ${CX + dx * 1.3} ${CY + 108}` }, tassel);
  });
  svgEl('circle', { class: 'rivet', cx: CX, cy: CY, r: 12 }, svg);
  svgEl('circle', { class: 'rivet-dot', cx: CX, cy: CY, r: 4 }, svg);

  return { svg, gajos, tassel };
}

// Ficha lateral: aparece al tocar un gajo, con el nombre, la descripción y las
// tecnologías. El abanico se corre a la izquierda para que queden los dos centrados.
function buildTip() {
  const tip = document.createElement('div');
  tip.className = 'fan-tip';
  tip.setAttribute('aria-live', 'polite');
  const card = document.createElement('div');
  card.className = 'tip-card';
  tip.appendChild(card);
  return { tip, card };
}

function fillTip(card, index, { onOpen, onClose }) {
  const item = cases[index];
  card.replaceChildren();

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'tip-close';
  close.setAttribute('aria-label', 'Cerrar ficha');
  close.textContent = '✕';
  close.addEventListener('click', onClose);

  const title = document.createElement('h3');
  title.textContent = item.dataset.title;

  const lead = document.createElement('p');
  lead.className = 'tip-lead';
  lead.textContent = $('.case-lead', item).textContent;

  const tags = document.createElement('ul');
  tags.className = 'tags';
  item.dataset.stack.split(' / ').forEach((tech) => {
    const li = document.createElement('li');
    li.textContent = tech;
    tags.appendChild(li);
  });

  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'tip-open';
  open.textContent = 'Ver detalle completo →';
  open.addEventListener('click', onOpen);

  card.append(close, title, lead, tags, open);
}

/* ---------- Armado ---------- */

export function initFan(onOpen) {
  const box = $('#fan-box');
  if (!box || !hasGsap || !cases.length) return;   // sin GSAP queda solo la lista

  const root = document.documentElement;
  const { svg, gajos, tassel } = buildSvg();
  const { tip, card } = buildTip();
  box.append(svg, tip);
  root.classList.add('fan-ready');

  const n = gajos.length;
  const mid = Math.max((n - 1) / 2, 1);
  const state = { scroll: 0, intro: gajos.map(() => ({ v: 0 })) };
  let wide = false;        // escritorio: el abanico se puede usar
  let introDone = false;
  let live = false;
  let selected = -1;       // gajo con la ficha abierta (-1 = ninguno)

  gsap.set(gajos.map((g) => g.gajo), { svgOrigin: `${CX} ${CY}` });

  // Pose de cada gajo: mezcla entre cerrado y abierto según la apertura inicial
  // (rebote) y el scroll (cierra primero los de los bordes).
  function render() {
    gajos.forEach((g, i) => {
      const edge = 1 - Math.abs(i - (n - 1) / 2) / mid;
      const closing = clamp(state.scroll * 1.35 - edge * 0.35, 0, 1);
      const amount = state.intro[i].v * (1 - closing);
      gsap.set(g.gajo, { rotation: g.closed + (g.open - g.closed) * amount });
    });

    const nowLive = wide && introDone && state.scroll < LIVE_UNTIL;
    if (nowLive !== live) {
      live = nowLive;
      box.classList.toggle('is-live', live);
      gajos.forEach((g) => { g.gajo.tabIndex = live ? 0 : -1; });
      if (!live) deselect();
    }
  }

  function setPop(i, on) {
    if (motionOK()) {
      gsap.to(gajos[i].pop, { y: on ? -POP : 0, duration: 0.35, ease: 'back.out(2)', overwrite: true });
    } else {
      gsap.set(gajos[i].pop, { y: on ? -POP / 2 : 0 });
    }
  }

  // La ficha aparece a la derecha y el abanico se corre a la izquierda, los dos
  // centrados en la sección. Sale al pasar el mouse por un gajo; si se toca, queda fija.
  let shown = -1;          // gajo cuya ficha se ve (-1 = ninguna)
  let pinned = false;      // ficha fijada con un toque
  let sliding = false;     // el abanico se está corriendo
  let hideTimer = 0;
  const pointer = { x: -1, y: -1 };

  let calm = false;        // tras volver del detalle, el mouse no abre nada hasta que se mueva de verdad

  box.addEventListener('pointermove', (e) => {
    if (calm && Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) > 4) calm = false;
    if (!calm) { pointer.x = e.clientX; pointer.y = e.clientY; }
  });

  function place(animate) {
    const fan = svg.getBoundingClientRect().width;
    const shift = -(TIP_W + TIP_GAP) / 2;
    const x = fan / 2 + shift + TIP_GAP;
    if (animate && motionOK()) {
      sliding = true;
      gsap.to(svg, { x: shift, duration: 0.7, ease: 'power3.inOut', overwrite: true, onComplete: () => { sliding = false; sync(); } });
      gsap.to(tip, { x, duration: 0.7, ease: 'power3.inOut', overwrite: true });
    } else {
      gsap.set(svg, { x: shift });
      gsap.set(tip, { x });
    }
  }

  function showTip(i) {
    clearTimeout(hideTimer);
    const wasShown = shown >= 0;
    shown = i;
    fillTip(card, i, { onOpen: () => onOpen(i, gajos[i].gajo), onClose: deselect });
    if (!wasShown) place(true);
    if (motionOK()) {
      gsap.to(card, { autoAlpha: 1, duration: 0.4, delay: wasShown ? 0 : 0.25, overwrite: true });
      if (!wasShown) gsap.fromTo(card, { x: 24 }, { x: 0, duration: 0.6, delay: 0.25, ease: 'power3.out' });
    } else {
      gsap.set(card, { autoAlpha: 1, x: 0 });
    }
  }

  function hideTip() {
    clearTimeout(hideTimer);
    shown = -1;
    sliding = false;
    if (motionOK()) {
      gsap.to(card, { autoAlpha: 0, duration: 0.25, overwrite: true });
      gsap.to(svg, { x: 0, duration: 0.7, ease: 'power3.inOut', overwrite: true });
    } else {
      gsap.set(card, { autoAlpha: 0 });
      gsap.set(svg, { x: 0 });
    }
  }

  // Al correrse el abanico, el mouse queda sobre otro gajo: cuando termina de moverse
  // se muestra la ficha del gajo que realmente está debajo.
  function sync() {
    if (!live || pinned || sliding || calm || pointer.x < 0) return;
    const under = document.elementFromPoint(pointer.x, pointer.y);
    const gajo = under && under.closest ? under.closest('.gajo') : null;
    const index = gajos.findIndex((g) => g.gajo === gajo);
    if (index >= 0 && index !== shown) showTip(index);
  }

  // Solo se oculta al salir de la zona (abanico + ficha), no al pasar de un gajo a otro
  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      const busy = svg.matches(':hover') || tip.matches(':hover') || tip.contains(document.activeElement)
        || gajos.some((g) => g.gajo === document.activeElement);
      if (!pinned && !busy) hideTip();
    }, 220);
  }

  function select(i) {
    if (selected >= 0 && selected !== i) setPop(selected, false);
    selected = i;
    pinned = true;
    setPop(i, true);
    showTip(i);
  }

  function deselect() {
    if (shown < 0 && !pinned) return;
    pinned = false;
    selected = -1;
    gajos.forEach((_, i) => setPop(i, false));
    hideTip();
  }

  // Al volver del detalle el abanico queda limpio, sin ficha abierta
  document.addEventListener('viewer-closed', () => { calm = true; deselect(); });

  [svg, tip].forEach((zone) => {
    zone.addEventListener('pointerenter', () => clearTimeout(hideTimer));
    zone.addEventListener('pointerleave', () => { if (!pinned) scheduleHide(); });
  });

  gajos.forEach(({ gajo }, i) => {
    // Pasar el mouse (o enfocar): el gajo sobresale y sale su ficha
    const enter = () => {
      if (!live) return;
      if (calm) return;
      if (i !== selected) setPop(i, true);
      if (!pinned && !sliding) showTip(i);
    };
    const leave = () => {
      if (!live) return;
      if (i !== selected) setPop(i, false);
      if (!pinned) scheduleHide();
    };
    gajo.addEventListener('pointerenter', enter);
    gajo.addEventListener('pointerleave', leave);
    gajo.addEventListener('focus', () => { if (gajo.matches(':focus-visible')) enter(); });   // al volver del detalle el foco regresa solo: no debe reabrir la ficha
    gajo.addEventListener('blur', leave);

    // Tocar un gajo deja su ficha fija; tocar el mismo otra vez abre el detalle completo
    const activate = () => {
      if (!live) return;
      if (pinned && selected === i) onOpen(i, gajo);
      else select(i);
    };
    gajo.addEventListener('click', activate);
    gajo.addEventListener('keydown', (e) => {
      if (!live) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
      if (e.key === 'Escape') deselect();
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        gajos[(i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n].gajo.focus();
      }
    });
  });

  // Apertura inicial: gajo por gajo, desde el centro, con rebote
  if (motionOK()) {
    gsap.to(state.intro, {
      v: 1, duration: 1.1, delay: 0.25, ease: 'back.out(2.2)',
      stagger: { each: 0.12, from: 'center' },
      onUpdate: render,
      onComplete: () => { introDone = true; render(); },
    });
    gsap.fromTo(tassel,
      { rotation: -7, svgOrigin: `${CX} ${CY}` },
      { rotation: 7, svgOrigin: `${CX} ${CY}`, duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  } else {
    state.intro.forEach((o) => { o.v = 1; });
    introDone = true;
  }
  gsap.set(tip, { yPercent: -50, x: 0 });
  gsap.set(card, { autoAlpha: 0 });
  render();

  // Escritorio con movimiento: portada fija mientras el scroll cierra el abanico.
  // En celular o con "reducir movimiento" no hay nada atado al scroll.
  gsap.matchMedia().add(
    { wide: WIDE, motion: '(prefers-reduced-motion: no-preference)' },
    (context) => {
      wide = context.conditions.wide;
      root.classList.toggle('fan-wide', wide);
      svg.setAttribute('aria-hidden', String(!wide));

      if (wide && context.conditions.motion && hasScrollTrigger) {
        const setScroll = (value, instant) => {
          if (instant) { gsap.killTweensOf(state); state.scroll = value; render(); return; }
          gsap.to(state, { scroll: value, duration: 0.35, ease: 'power2.out', overwrite: true, onUpdate: render });
        };
        ScrollTrigger.create({
          trigger: '#inicio',
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 0.9),
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => setScroll(self.progress),
          onLeave: () => setScroll(1, true),
          onLeaveBack: () => setScroll(0, true),
        });
      }
      render();

      return () => {
        gsap.killTweensOf(state);
        state.scroll = 0;
        wide = false;
        root.classList.remove('fan-wide');
        render();
      };
    },
  );
}
