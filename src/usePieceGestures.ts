import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';

export function usePieceGestures<T extends HTMLElement>(count: number, onChange: (direction: -1 | 1) => void) {
 const frame = useRef<T>(null);
 const pointer = useRef<{x: number; y: number; id: number} | null>(null);
 const change = useRef(onChange);
 change.current = onChange;
 useEffect(() => {
  const element = frame.current;
  if (!element || count < 2) return;
  let accumulated = 0, lastEvent = 0, lastChange = -Infinity;
  const wheel = (event: WheelEvent) => {
   if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
   event.preventDefault();
   const now = performance.now();
   if (now - lastChange < 500) return;
   if (now - lastEvent > 160 || Math.sign(event.deltaX) !== Math.sign(accumulated)) accumulated = 0;
   lastEvent = now;
   accumulated += event.deltaX * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1);
   if (Math.abs(accumulated) >= 45) { change.current(accumulated > 0 ? 1 : -1); accumulated = 0; lastChange = now; }
  };
  element.addEventListener('wheel', wheel, {passive: false});
  return () => element.removeEventListener('wheel', wheel);
 }, [count]);
 const cancel = () => { pointer.current = null; };
 return {
  ref: frame,
  onKeyDown: (event: KeyboardEvent<T>) => {
   if (count > 1 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
    event.preventDefault(); change.current(event.key === 'ArrowRight' ? 1 : -1);
   }
  },
  onPointerDown: (event: PointerEvent<T>) => {
   if (!event.isPrimary || event.button !== 0 || count < 2) return;
   pointer.current = {x: event.clientX, y: event.clientY, id: event.pointerId};
   event.currentTarget.setPointerCapture(event.pointerId);
  },
  onPointerCancel: cancel,
  onLostPointerCapture: cancel,
  onPointerUp: (event: PointerEvent<T>) => {
   const start = pointer.current; pointer.current = null;
   if (!start || start.id !== event.pointerId || count < 2) return;
   const dx = event.clientX - start.x, dy = event.clientY - start.y;
   if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.5) change.current(dx < 0 ? 1 : -1);
  }
 };
}
