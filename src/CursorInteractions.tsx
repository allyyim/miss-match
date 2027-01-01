import { useEffect, useRef, type CSSProperties } from 'react';
import { lerp, magneticOffset, type Point } from './interactions';

const MAGNETIC_SELECTOR = '.primary:not(:disabled), .secondary:not(:disabled), .sidebar nav button';
const HOVER_SELECTOR = `${MAGNETIC_SELECTOR}, a, button, [role="button"]`;
const MAGNETIC_RADIUS = 90;
const MAGNETIC_STRENGTH = 0.3;
const MAGNET_EASE = 0.2;
const CURSOR_EASE = 0.18;

type Magnet = { target: Point; current: Point };

export function CursorInteractions({ avatarStyle }: { avatarStyle?: CSSProperties }) {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (!cursor || !finePointer || reduced) return;

    const pointer: Point = { x: 0, y: 0 };
    const position: Point = { x: 0, y: 0 };
    const magnets = new Map<HTMLElement, Magnet>();
    let frame = 0;

    const setTargets = (origin?: Point) => {
      const found = new Set(document.querySelectorAll<HTMLElement>(MAGNETIC_SELECTOR));
      found.forEach(el => {
        if (!magnets.has(el)) magnets.set(el, { target: { x: 0, y: 0 }, current: { x: 0, y: 0 } });
      });
      magnets.forEach((magnet, el) => {
        if (!origin || !found.has(el)) {
          magnet.target = { x: 0, y: 0 };
          return;
        }
        const rect = el.getBoundingClientRect();
        const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        magnet.target = magneticOffset(origin, center, MAGNETIC_RADIUS, MAGNETIC_STRENGTH);
      });
    };

    const onMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      cursor.classList.add('is-visible');
      const hovering = event.target instanceof Element && !!event.target.closest(HOVER_SELECTOR);
      cursor.classList.toggle('is-hovering', hovering);
      setTargets(pointer);
    };

    const onLeave = () => {
      cursor.classList.remove('is-visible', 'is-hovering');
      setTargets();
    };

    const tick = () => {
      position.x = lerp(position.x, pointer.x, CURSOR_EASE);
      position.y = lerp(position.y, pointer.y, CURSOR_EASE);
      cursor.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
      magnets.forEach((magnet, el) => {
        magnet.current.x = lerp(magnet.current.x, magnet.target.x, MAGNET_EASE);
        magnet.current.y = lerp(magnet.current.y, magnet.target.y, MAGNET_EASE);
        const settled = Math.abs(magnet.current.x) < 0.01 && Math.abs(magnet.current.y) < 0.01 && magnet.target.x === 0 && magnet.target.y === 0;
        if (settled || !el.isConnected) {
          el.style.translate = '';
          if (!el.isConnected || settled) magnets.delete(el);
          return;
        }
        el.style.translate = `${magnet.current.x}px ${magnet.current.y}px`;
      });
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      magnets.forEach((_, el) => { el.style.translate = ''; });
      magnets.clear();
    };
  }, []);

  return (
    <div ref={cursorRef} className="cursor-avatar" aria-hidden="true">
      <span className="cursor-avatar-face" style={avatarStyle} />
    </div>
  );
}
