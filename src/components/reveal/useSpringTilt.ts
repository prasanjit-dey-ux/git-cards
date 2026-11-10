import { useEffect, useRef, type RefObject } from 'react';

export const MAX_TILT = 12;

/**
 * Tiny spring, SwiftUI style: critically/under-damped driven by a response /
 * bounce pair, stepped with explicit integrator updates.
 */
class Spring {
  x: number;
  v = 0;
  to: number;
  k: number;
  c: number;

  constructor(x: number, response = 0.5, bounce = 0) {
    this.x = this.to = x;
    this.k = (2 * Math.PI / response) ** 2;
    this.c = (4 * Math.PI * (1 - bounce)) / response;
  }

  step(h: number) {
    this.v += (this.k * (this.to - this.x) - this.c * this.v) * h;
    this.x += this.v * h;
  }
}

/**
 * Spring-driven 3D tilt for the holo card. Same contract as useTilt: returns a
 * ref and writes CSS variables straight onto the element (--rx, --ry, --px,
 * --py, --hyp, plus --sx/--sy for compatibility) inside a requestAnimationFrame
 * loop, so pointer moves never cause React re-renders.
 *
 * No CSS transition is set on transform: four springs (rx, ry, px, py) drive
 * the motion, running in one rAF loop while any of them is still moving.
 *
 * Works with touch too (plain pointer events, no hover check), but is fully
 * inert when prefers-reduced-motion is set.
 * Attach the returned ref to the element that carries the rotation transform.
 */
export function useSpringTilt<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    // Measure the un-tilted parent: the element's own rect changes as it tilts.
    const bounds = el.parentElement ?? el;

    const rx = new Spring(0, 0.5, 0.3);
    const ry = new Spring(0, 0.5, 0.3);
    const qx = new Spring(50, 0.5, 0.3); // pointer x, 0..100
    const qy = new Spring(50, 0.5, 0.3); // pointer y, 0..100
    const springs = [rx, ry, qx, qy];

    let frame = 0;
    let last = 0;

    const settled = (spring: Spring) => Math.abs(spring.v) <= 0.01 && Math.abs(spring.to - spring.x) <= 0.01;

    const write = () => {
      el.style.setProperty('--rx', `${rx.x.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${ry.x.toFixed(2)}deg`);
      el.style.setProperty('--px', qx.x.toFixed(2));
      el.style.setProperty('--py', qy.x.toFixed(2));
      // Hypotenuse of the tilt, normalised 0..1: drives foil/glare intensity.
      const hyp = Math.min(1, Math.hypot(rx.x, ry.x) / MAX_TILT);
      el.style.setProperty('--hyp', hyp.toFixed(4));
      // Kept for compatibility with the old sheen layer.
      el.style.setProperty('--sx', `${qx.x.toFixed(2)}%`);
      el.style.setProperty('--sy', `${qy.x.toFixed(2)}%`);
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      for (const spring of springs) spring.step(dt);
      write();
      frame = springs.every(settled) ? 0 : requestAnimationFrame(tick);
    };

    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onEnter = () => {
      el.dataset.tilting = 'true';
    };

    const onMove = (event: PointerEvent) => {
      const rect = bounds.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      // Pointer on the right (px > 0) tilts the right edge away: rotateY(+).
      // Pointer at the top (py < 0) tilts the top edge away: rotateX(+).
      rx.to = -py * 2 * MAX_TILT;
      ry.to = px * 2 * MAX_TILT;
      qx.to = (px + 0.5) * 100;
      qy.to = (py + 0.5) * 100;
      wake();
    };

    const onLeave = () => {
      rx.to = 0;
      ry.to = 0;
      qx.to = 50;
      qy.to = 50;
      delete el.dataset.tilting;
      wake();
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerdown', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointercancel', onLeave);

    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerdown', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointercancel', onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
