import React, { useEffect, useRef } from 'react';
import { useAppStore } from '../../state/useAppStore';

export const CustomCursor: React.FC = () => {
  const { cursorState, cursorText, customCursorEnabled } = useAppStore();
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  const posRef = useRef({ x: -100, y: -100 });
  const targetPosRef = useRef({ x: -100, y: -100 });
  const isTouchRef = useRef(false);

  useEffect(() => {
    // Detect touch device
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      isTouchRef.current = true;
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      targetPosRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove);

    let animationFrameId: number;
    const render = () => {
      // Lerp smoothing formula: P_new = P_old + 0.2 * (P_target - P_old)
      posRef.current.x += (targetPosRef.current.x - posRef.current.x) * 0.22;
      posRef.current.y += (targetPosRef.current.y - posRef.current.y) * 0.22;

      if (cursorRef.current && dotRef.current) {
        cursorRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`;
        dotRef.current.style.transform = `translate3d(${targetPosRef.current.x}px, ${targetPosRef.current.y}px, 0)`;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  if (!customCursorEnabled || isTouchRef.current) return null;

  const isHovering = cursorState === 'HOVER';
  const isClicking = cursorState === 'CLICK';
  const isDragging = cursorState === 'DRAG';
  const isDiscover = cursorState === 'DISCOVER';

  return (
    <>
      {/* Precision Instant Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-2.5 h-2.5 bg-accent-blue rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 shadow-sm"
        style={{ opacity: isDragging ? 0 : 0.8 }}
      />

      {/* Smooth Lerp Ring */}
      <div
        ref={cursorRef}
        className={`fixed top-0 left-0 pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-all duration-200 ease-out border rounded-full ${
          isHovering
            ? 'w-12 h-12 bg-accent-blue/15 border-accent-blue scale-110'
            : isClicking
            ? 'w-6 h-6 bg-accent-blue/30 border-accent-blue scale-90'
            : isDragging
            ? 'w-10 h-10 bg-accent-purple/20 border-accent-purple rounded-lg'
            : isDiscover
            ? 'w-14 h-14 bg-gradient-to-r from-accent-blue/20 to-accent-purple/20 border-accent-purple animate-pulse'
            : 'w-8 h-8 bg-transparent border-foreground/25'
        }`}
      >
        {cursorText && (
          <span className="text-[9px] font-bold tracking-wider uppercase text-accent-blue px-1 select-none animate-fadeIn">
            {cursorText}
          </span>
        )}
      </div>
    </>
  );
};
