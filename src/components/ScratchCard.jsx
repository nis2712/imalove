import { useRef, useEffect, useState, useCallback } from 'react';

/**
 * Interactive HTML5 canvas scratch-off foil card (Scratch-to-Reveal).
 * Works with mouse drag and touch swipe; automatically reveals once ~42% is cleared.
 */
export default function ScratchCard({
  children,
  foilColors = ['#fbcfe8', '#f9a8d4', '#fda4af'],
  foilTextColor = '#881337',
  promptText = '✨ Gosok untuk buka...',
  onReveal,
  className = '',
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef(null);
  const lastCheckRef = useRef(0);

  const [isRevealed, setIsRevealed] = useState(false);
  const [foilReady, setFoilReady] = useState(false);

  const paintFoil = useCallback(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || isRevealed) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Metallic / pastel gradient foil
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, foilColors[0] || '#fbcfe8');
    grad.addColorStop(0.5, foilColors[1] || '#f9a8d4');
    grad.addColorStop(1, foilColors[2] || foilColors[0] || '#fda4af');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal shimmer stripes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 4;
    for (let x = -height; x < width + height; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }

    // Prompt text centered on foil
    ctx.fillStyle = foilTextColor;
    ctx.font = '700 12px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(promptText, width / 2, height / 2);

    setFoilReady(true);
  }, [foilColors, foilTextColor, isRevealed, promptText]);

  useEffect(() => {
    paintFoil();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (!isRevealed) paintFoil();
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [paintFoil, isRevealed]);

  const checkProgress = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    if (!width || !height) return;

    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let sampled = 0;
    // Sample every 16th pixel for fast evaluation
    for (let i = 3; i < data.length; i += 64) {
      sampled++;
      if (data[i] < 128) cleared++;
    }
    if (sampled > 0 && cleared / sampled >= 0.42) {
      setIsRevealed(true);
      onReveal?.();
    }
  }, [isRevealed, onReveal]);

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const ctx = canvas.getContext('2d');

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 28;

    ctx.beginPath();
    if (lastPosRef.current) {
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPosRef.current = { x, y };

    const now = Date.now();
    if (now - lastCheckRef.current > 140) {
      lastCheckRef.current = now;
      checkProgress();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden select-none ${className}`}
    >
      {/* Hidden underlying content (kept invisible until canvas paints first frame) */}
      <div className={foilReady || isRevealed ? 'opacity-100' : 'opacity-0'}>
        {children}
      </div>

      {/* Scratch-off foil canvas */}
      {!isRevealed && (
        <>
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              isDrawingRef.current = true;
              lastPosRef.current = null;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              isDrawingRef.current = false;
              lastPosRef.current = null;
              checkProgress();
            }}
            onPointerCancel={() => {
              isDrawingRef.current = false;
              lastPosRef.current = null;
            }}
            style={{ touchAction: 'none' }}
            className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing rounded-inherit"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsRevealed(true);
              onReveal?.();
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/75 text-gray-600 hover:bg-white shadow-xs cursor-pointer"
            title="Buka langsung"
          >
            Buka
          </button>
        </>
      )}
    </div>
  );
}
