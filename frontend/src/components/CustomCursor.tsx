import React, { useEffect, useRef } from 'react';

export function CustomCursor() {
  const dotRef     = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
      if (dotRef.current)     dotRef.current.style.display     = 'none';
      if (outlineRef.current) outlineRef.current.style.display = 'none';
      return;
    }

    let rafId = 0;
    let mouseX = -100;
    let mouseY = -100;

    const move = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const t = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
        if (dotRef.current)     dotRef.current.style.transform     = t;
        if (outlineRef.current) outlineRef.current.style.transform = t;
      });
    };

    window.addEventListener('mousemove', move, { passive: true });
    return () => {
      window.removeEventListener('mousemove', move);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div ref={dotRef}     className="custom-cursor-dot" />
      <div ref={outlineRef} className="custom-cursor-outline" />
    </>
  );
}
