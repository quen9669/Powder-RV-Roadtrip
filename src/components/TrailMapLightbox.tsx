import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Maximize2, Move, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

interface TrailMapLightboxProps {
  imageUrl: string;
  title: string;
  subtitle?: string;
  officialUrl?: string;
  onClose: () => void;
}

export function TrailMapLightbox({
  imageUrl,
  title,
  subtitle,
  officialUrl,
  onClose,
}: TrailMapLightboxProps) {
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null);

  const clampZoom = useCallback((val: number) => Math.min(4.5, Math.max(1, Number(val.toFixed(2)))), []);

  const resetView = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') setZoom((z) => clampZoom(z + 0.5));
      if (e.key === '-') {
        setZoom((z) => {
          const next = clampZoom(z - 0.5);
          if (next === 1) setOffset({ x: 0, y: 0 });
          return next;
        });
      }
      if (e.key === '0') resetView();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clampZoom, onClose, resetView]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.35 : -0.35;
    setZoom((z) => {
      const next = clampZoom(z + delta);
      if (next === 1) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragStartRef.current) return;
    setOffset({
      x: dragStartRef.current.origX + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.origY + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-[1200] bg-slate-950/92 backdrop-blur-md flex flex-col select-none"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-900/95 border-b border-white/10 text-white">
        <div className="min-w-0">
          <div className="text-sm sm:text-base font-bold truncate">{title}</div>
          {subtitle && <div className="text-xs text-slate-300 truncate">{subtitle}</div>}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() =>
              setZoom((z) => {
                const next = clampZoom(z - 0.5);
                if (next === 1) setOffset({ x: 0, y: 0 });
                return next;
              })
            }
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title="Dézoomer (-)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono-tech px-2 min-w-[52px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => clampZoom(z + 0.5))}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title="Zoomer (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(2.5)}
            className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
            title="Zoom rapide 250%"
          >
            250%
          </button>
          <button
            onClick={() => setZoom(4)}
            className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
            title="Zoom max lecture pistes 400%"
          >
            400%
          </button>
          <button
            onClick={resetView}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title="Réinitialiser (0)"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          {officialUrl && (
            <a
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Portail officiel
            </a>
          )}
          <button
            onClick={onClose}
            className="ml-1 p-2 rounded-xl bg-rose-500/85 hover:bg-rose-500 text-white cursor-pointer"
            title="Fermer (Échap)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Zoom & Pan Canvas */}
      <div
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`flex-1 overflow-hidden flex items-center justify-center p-4 touch-none ${
          zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
        }`}
        onClick={() => {
          if (zoom === 1) setZoom(2.2);
        }}
      >
        <img
          src={assetUrl(imageUrl)}
          alt={title}
          draggable={false}
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
          className="max-w-full max-h-full object-contain rounded-xl shadow-2xl transition-transform duration-75 will-change-transform"
        />
      </div>

      <div className="text-center py-2 px-3 text-[11px] text-slate-300 bg-slate-950/80 flex flex-wrap items-center justify-center gap-3">
        <span className="inline-flex items-center gap-1">
          <Maximize2 className="w-3 h-3" />
          Molette ou + / - jusqu’à 450% pour lire chaque nom de piste
        </span>
        <span className="inline-flex items-center gap-1">
          <Move className="w-3 h-3" />
          Cliquez-glissez pour déplacer le plan zoomé · Échap pour fermer
        </span>
      </div>
    </div>
  );
}
