import { useEffect, useRef, type RefObject } from 'react';

export const MAX_TILT = 12;

const FOLLOW_TRANSITION = 'transform 120ms ease-out';
const RESET_TRANSITION = 'transform 500ms cubic-bezier(.2,.8,.2,1)';

interface Pointer {
  px: number;
  py: number;
}

/**
 * 3D hover tilt for a floating card. Writes CSS variables straight onto the
 * element (--rx, --ry, --sx, --sy) inside a requestAnimationFrame, so pointer
 * moves never cause React re-renders. Sets data-tilting="true" while hovered.
 *
 * Inert on touch / coarse pointers and when prefers-reduced-motion is set.
 * Attach the returned ref to the element that carries the rotation transform.
 */
export function useTilt<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduceMotion) return;

    // Measure the un-tilted parent: the element's own rect changes as it tilts.
    const bounds = el.parentElement ?? el;
    let frame = 0;
    let pending: Pointer | null = null;

    const apply = () => {
      frame = 0;
      if (!pending) return;
      const { px, py } = pending;
      // Pointer on the right (px > 0) tilts the right edge away: rotateY(+) does that in CSS.
      // Pointer at the top (py < 0) tilts the top edge away: rotateX(+) does that in CSS.
      el.style.setProperty('--rx', `${(-py * 2 * MAX_TILT).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(px * 2 * MAX_TILT).toFixed(2)}deg`);
      el.style.setProperty('--sx', `${((px + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--sy', `${((py + 0.5) * 100).toFixed(1)}%`);
    };

    const onEnter = () => {
      el.style.transition = FOLLOW_TRANSITION;
      el.dataset.tilting = 'true';
    };

    const onMove = (event: PointerEvent) => {
      const rect = bounds.getBoundingClientRect();
      pending = {
        px: (event.clientX - rect.left) / rect.width - 0.5,
        py: (event.clientY - rect.top) / rect.height - 0.5,
      };
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onLeave = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      pending = null;
      el.style.transition = RESET_TRANSITION;
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      delete el.dataset.tilting;
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
