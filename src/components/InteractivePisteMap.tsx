import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Compass, RotateCcw } from 'lucide-react';

interface InteractivePisteMapProps {
  resortName: string;
  lat: number;
  lng: number;
  elevationSummary: string;
}

export function InteractivePisteMap({
  resortName,
  lat,
  lng,
  elevationSummary,
}: InteractivePisteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 13,
      minZoom: 11,
      maxZoom: 17,
      zoomControl: true,
    });

    // Relief base layer (OpenTopoMap)
    L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
      maxZoom: 17,
      attribution: '© OpenTopoMap · OpenSnowMap',
    }).addTo(map);

    // Ski runs & lifts overlay (OpenSnowMap)
    L.tileLayer('https://tiles.opensnowmap.org/pistes/{z}/{x}/{y}.png', {
      maxZoom: 17,
      opacity: 0.92,
      attribution: '© OpenSnowMap.org',
    }).addTo(map);

    const markerIcon = L.divIcon({
      className: 'piste-center-icon',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      html: `<div style="width:28px;height:28px;border-radius:9999px;background:#0284c7;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;">⛷️</div>`,
    });

    L.marker([lat, lng], { icon: markerIcon })
      .bindPopup(`<strong>${resortName}</strong><br/>${elevationSummary}`)
      .addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, resortName, elevationSummary]);

  const handleRecenter = () => {
    mapRef.current?.setView([lat, lng], 13, { animate: true });
  };

  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-sky-600" />
          <div>
            <div className="text-xs sm:text-sm font-extrabold text-slate-900">
              Carte interactive OpenSnowMap · {resortName}
            </div>
            <div className="text-[11px] text-slate-500">
              Zoom vectoriel illimité sur les tracés de pistes, couloirs et remontées mécaniques
            </div>
          </div>
        </div>
        <button
          onClick={handleRecenter}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Recentrer
        </button>
      </div>

      <div className="relative h-[420px] sm:h-[520px] w-full bg-slate-100">
        <div ref={containerRef} className="w-full h-full" />

        {/* Legend Overlay */}
        <div className="absolute bottom-3 left-3 z-[400] rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-md px-3 py-2 text-[11px] text-slate-700 flex flex-wrap items-center gap-2.5">
          <span className="font-extrabold text-slate-900">Légende OpenSnowMap :</span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-1 rounded-full bg-emerald-500 inline-block" /> Facile
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-1 rounded-full bg-sky-600 inline-block" /> Intermédiaire
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-1 rounded-full bg-rose-600 inline-block" /> Difficile / Noir
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-1 rounded-full bg-slate-900 inline-block" /> Expert / Freeride
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-0.5 bg-amber-600 inline-block" /> Remontée
          </span>
        </div>
      </div>
    </div>
  );
}
