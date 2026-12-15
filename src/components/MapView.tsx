import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  Compass,
  Download,
  ExternalLink,
  FileText,
  Layers,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { PLACES } from '../data/places';
import { RESORTS } from '../data/resorts';
import { getAlpineDetourCoords, getDayRoadCoords } from '../data/routeGeometries';
import { RV_SPOTS } from '../data/rvSpots';
import type { ItineraryScenario, Place, Resort, RvSpot } from '../types';
import { assetUrl } from '../utils/assetUrl';
import {
  PLACE_CATEGORY_META,
  RV_CATEGORY_META,
  WINTER_STATUS_META,
  ZONE_LABELS,
} from '../utils/labels';
import {
  exportScenarioToGpx,
  exportScenarioToKml,
  getGoogleMapsRouteParts,
  getPlaceVisualMeta,
  getRvVisualMeta,
} from '../utils/mapExport';
import { downloadStandaloneOfflineRoadbook } from '../utils/offlineExport';

type MapFilterGroup =
  | 'all'
  | 'resorts'
  | 'parks'
  | 'groceries'
  | 'ski_shops'
  | 'rv_sleep'
  | 'dump_propane'
  | 'food_apres'
  | 'see_springs'
  | 'warnings';

type SelectedEntity =
  | { kind: 'resort'; item: Resort }
  | { kind: 'rv'; item: RvSpot }
  | { kind: 'place'; item: Place }
  | null;

interface MapViewProps {
  activeScenario: ItineraryScenario;
  onOpenResort: (resortId: string) => void;
}

function createPinIcon(hex: string, glyph: string, isLarge = false) {
  const size = isLarge ? 34 : 28;
  return L.divIcon({
    className: 'custom-div-icon',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${hex};
      border:2.5px solid #ffffff;
      box-shadow:0 3px 10px rgba(15,35,58,0.35);
      display:flex;
      align-items:center;
      justify-content:center;
      color:#ffffff;
      font-weight:800;
      font-size:${isLarge ? 13 : 11}px;
      font-family:Outfit, sans-serif;
    ">${glyph}</div>`,
  });
}

export function MapView({ activeScenario, onOpenResort }: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  const [filterGroup, setFilterGroup] = useState<MapFilterGroup>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [basemap, setBasemap] = useState<'osm' | 'topo'>('osm');
  const [selected, setSelected] = useState<SelectedEntity>(null);
  const [showExportHelp, setShowExportHelp] = useState(false);
  const gMapsParts = useMemo(() => getGoogleMapsRouteParts(activeScenario), [activeScenario]);

  const dayRoadLegs = useMemo(() => {
    return activeScenario.days.map((d) => ({
      day: d,
      latLngs: getDayRoadCoords(activeScenario.id, d.dayNumber, d.routePoints).map(
        (p) => [p.lat, p.lng] as [number, number]
      ),
    }));
  }, [activeScenario]);

  const alpineSafeDetour: [number, number][] = useMemo(() => getAlpineDetourCoords(), []);

  // Filtered entity list for Airbnb-style left sidebar
  const visibleEntities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: {
      key: string;
      title: string;
      subtitle: string;
      badge: string;
      image: string;
      coords: { lat: number; lng: number };
      entity: Exclude<SelectedEntity, null>;
    }[] = [];

    const showResorts = filterGroup === 'all' || filterGroup === 'resorts';
    const showParks = filterGroup === 'all' || filterGroup === 'parks';
    const showGroceries = filterGroup === 'all' || filterGroup === 'groceries';
    const showSkiShops = filterGroup === 'all' || filterGroup === 'ski_shops';
    const showRvSleep = filterGroup === 'all' || filterGroup === 'rv_sleep';
    const showDumpPropane = filterGroup === 'all' || filterGroup === 'dump_propane';
    const showFood = filterGroup === 'all' || filterGroup === 'food_apres';
    const showSee = filterGroup === 'all' || filterGroup === 'see_springs';
    const showWarnings = filterGroup === 'all' || filterGroup === 'warnings';

    if (showResorts) {
      RESORTS.forEach((resort) => {
        if (q && !`${resort.name} ${resort.state} ${resort.tagline}`.toLowerCase().includes(q)) return;
        list.push({
          key: `resort-${resort.id}`,
          title: resort.name,
          subtitle: `${resort.state} · ${resort.snowFebCm} cm/févr · ${resort.verticalM} m`,
          badge: resort.isFavorite ? '★ Station Top 4' : '🎁 Station Bonus',
          image: resort.heroImage,
          coords: resort.coords,
          entity: { kind: 'resort', item: resort },
        });
      });
    }

    RV_SPOTS.forEach((spot) => {
      const isSleep =
        spot.category === 'rv_park' ||
        spot.category === 'overnight_lot' ||
        spot.category === 'boondocking';
      const isDumpPropane = spot.category === 'dump_station' || spot.category === 'propane';
      const isWarn = spot.category === 'warning_no_camp';

      if (
        (isSleep && !showRvSleep) ||
        (isDumpPropane && !showDumpPropane) ||
        (isWarn && !showWarnings)
      ) {
        return;
      }
      if (q && !`${spot.name} ${spot.address} ${spot.summary}`.toLowerCase().includes(q)) return;

      const meta = RV_CATEGORY_META[spot.category];
      list.push({
        key: `rv-${spot.id}`,
        title: spot.name,
        subtitle: `${spot.priceEstimate} · ${WINTER_STATUS_META[spot.winterStatus].label}`,
        badge: `${meta.emoji} ${meta.label}`,
        image: spot.image,
        coords: spot.coords,
        entity: { kind: 'rv', item: spot },
      });
    });

    PLACES.forEach((place) => {
      const isParks = place.category === 'national_park';
      const isGroceries = place.category === 'groceries';
      const isSkiShop = place.category === 'ski_shop';
      const isFood =
        place.category === 'restaurant' ||
        place.category === 'apres_ski' ||
        place.category === 'ipa_brewery' ||
        place.category === 'american_food' ||
        place.category === 'breakfast';
      const isSee = place.category === 'see' || place.category === 'hot_springs';
      const isAvoid = place.category === 'avoid';

      if (
        (isParks && !showParks) ||
        (isGroceries && !showGroceries) ||
        (isSkiShop && !showSkiShops) ||
        (isFood && !showFood) ||
        (isSee && !showSee) ||
        (isAvoid && !showWarnings)
      ) {
        return;
      }
      if (
        q &&
        !`${place.name} ${place.city} ${place.specialty} ${place.wildlife?.join(' ') ?? ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return;
      }

      const meta = PLACE_CATEGORY_META[place.category];
      list.push({
        key: `place-${place.id}`,
        title: place.name,
        subtitle: `${place.city} · ${place.priceLevel}`,
        badge: `${meta.emoji} ${meta.label}`,
        image: place.image,
        coords: place.coords,
        entity: { kind: 'place', item: place },
      });
    });

    return list;
  }, [filterGroup, searchQuery]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [44.8, -111.8],
      zoom: 5,
      zoomControl: false,
    });

    L.control.zoom({ position: 'topright' }).addTo(map);
    const tile = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    tileLayerRef.current = tile;
    layersRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layersRef.current = null;
      tileLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !tileLayerRef.current) return;
    map.removeLayer(tileLayerRef.current);
    const url =
      basemap === 'topo'
        ? 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
        : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution =
      basemap === 'topo'
        ? '&copy; OpenStreetMap, SRTM | OpenTopoMap'
        : '&copy; OpenStreetMap contributors';
    tileLayerRef.current = L.tileLayer(url, { attribution, maxZoom: 17 }).addTo(map);
  }, [basemap]);

  useEffect(() => {
    const group = layersRef.current;
    if (!group) return;
    group.clearLayers();

    // Real highway geometry per day (clickable -> opens Google Maps driving leg)
    dayRoadLegs.forEach(({ day, latLngs }, idx) => {
      if (latLngs.length < 2) return;
      const color = idx % 2 === 0 ? '#0284C7' : '#EA580C';
      const line = L.polyline(latLngs, {
        color,
        weight: 4,
        opacity: 0.85,
      });
      line.bindTooltip(
        `🛣️ Jour ${day.dayNumber} · ${day.from} → ${day.to} (${day.distanceKm} km)`,
        { sticky: true }
      );
      line.bindPopup(
        `<div style="font-family:system-ui,sans-serif;font-size:12px;line-height:1.4">
          <strong>Jour ${day.dayNumber} : ${day.title}</strong><br/>
          ${day.distanceKm} km (${day.driveTimeLabel})<br/>
          <a href="${day.googleMapsDirUrl}" target="_blank" rel="noopener noreferrer" style="color:#0284C7;font-weight:700">🗺️ Ouvrir cette route dans Google Maps ↗</a>
        </div>`
      );
      line.addTo(group);

      // Numbered step pin 1..11 at destination
      const destPt = day.routePoints[day.routePoints.length - 1] ?? day.routePoints[0];
      if (destPt) {
        const stepMarker = L.marker([destPt.lat, destPt.lng], {
          icon: createPinIcon('#0F233A', String(day.dayNumber), true),
          zIndexOffset: 650,
        });
        stepMarker.bindTooltip(
          `Étape ${day.dayNumber}/${activeScenario.days.length} · ${day.to} (${day.distanceKm} km)`,
          { direction: 'top', offset: [0, -12] }
        );
        stepMarker.bindPopup(
          `<div style="font-family:system-ui,sans-serif;font-size:12px;line-height:1.4">
            <strong>Étape ${day.dayNumber} · ${day.dateLabel}</strong><br/>
            ${day.title}<br/>
            🚐 <em>${day.rvNightLabel}</em><br/>
            <a href="${day.googleMapsDirUrl}" target="_blank" rel="noopener noreferrer" style="color:#0284C7;font-weight:700">🗺️ Trajet Google Maps ↗</a>
          </div>`
        );
        stepMarker.addTo(group);
      }
    });

    L.polyline(alpineSafeDetour, {
      color: '#D97706',
      weight: 3.5,
      dashArray: '6 8',
      opacity: 0.88,
    })
      .bindTooltip('Contournement RV Safe par Alpine WY (si Teton Pass fermé/neigeux)', { sticky: true })
      .addTo(group);

    visibleEntities.forEach((entry) => {
      const { entity } = entry;
      let hex = '#0284C7';
      let glyph = '•';
      let isLarge = false;
      let tooltip = entry.title;

      if (entity.kind === 'resort') {
        hex = entity.item.isFavorite ? '#0F233A' : '#0284C7';
        glyph = '⛷️';
        isLarge = entity.item.isFavorite;
        tooltip = `⛷️ ${entity.item.shortName} (${entity.item.snowFebCm} cm/févr.)`;
      } else if (entity.kind === 'rv') {
        const meta = getRvVisualMeta(entity.item);
        hex = meta.hex;
        glyph = meta.emoji;
        tooltip = `${meta.emoji} ${entity.item.name}`;
      } else {
        const meta = getPlaceVisualMeta(entity.item);
        hex = meta.hex;
        glyph = meta.emoji;
        const animals =
          entity.item.wildlife && entity.item.wildlife.length > 0
            ? ` · 🐾 ${entity.item.wildlife.join(', ')}`
            : '';
        tooltip = `${meta.emoji} ${entity.item.name}${animals}`;
      }

      const marker = L.marker([entry.coords.lat, entry.coords.lng], {
        icon: createPinIcon(hex, glyph, isLarge),
        zIndexOffset: isLarge ? 500 : 120,
      });
      marker.bindTooltip(tooltip, { direction: 'top', offset: [0, -10] });
      marker.on('click', () => setSelected(entity));
      marker.addTo(group);
    });
  }, [visibleEntities, dayRoadLegs, alpineSafeDetour, activeScenario.days.length]);

  const focusArea = (lat: number, lng: number, zoom: number) => {
    mapRef.current?.flyTo([lat, lng], zoom, { duration: 0.7 });
  };

  const handleSelectFromSidebar = (entry: (typeof visibleEntities)[number]) => {
    setSelected(entry.entity);
    mapRef.current?.flyTo([entry.coords.lat, entry.coords.lng], 11, { duration: 0.65 });
  };

  const filters: { id: MapFilterGroup; label: string }[] = [
    { id: 'all', label: '✨ Tout voir' },
    { id: 'resorts', label: '🏔️ Stations' },
    { id: 'parks', label: '🏞️ Parcs & Faune' },
    { id: 'groceries', label: '🛒 Supermarchés' },
    { id: 'ski_shops', label: '🎿 Ski Shops' },
    { id: 'rv_sleep', label: '🚐 RV & Navettes' },
    { id: 'dump_propane', label: '💧 Vidanges & 🔥 Propane' },
    { id: 'food_apres', label: '🍺 IPA & 🍔 Bouffe' },
    { id: 'see_springs', label: '♨️ Hot Springs & 📸 Voir' },
    { id: 'warnings', label: '⚠️ Alertes' },
  ];

  return (
    <div className="space-y-3">
      {/* FILTER & ZONE TOOLBAR */}
      <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher station, hot spring, IPA, vidange..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => focusArea(45.5, -111.8, 5)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap cursor-pointer"
            >
              🗺️ Vue Boucle
            </button>
            <button
              onClick={() => focusArea(45.45, -111.2, 9)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap cursor-pointer"
            >
              Big Sky
            </button>
            <button
              onClick={() => focusArea(43.65, -110.95, 9)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap cursor-pointer"
            >
              Targhee / Jackson
            </button>
            <button
              onClick={() => focusArea(40.62, -111.78, 10)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap cursor-pointer"
            >
              Alta / SLC
            </button>
            <button
              onClick={() => setBasemap(basemap === 'osm' ? 'topo' : 'osm')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-sky-50 border border-sky-200 text-sky-800 whitespace-nowrap cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              {basemap === 'osm' ? 'Relief Topo' : 'Carte Route'}
            </button>
          </div>
        </div>

        <div className="flex items-center sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterGroup(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition cursor-pointer ${
                filterGroup === f.id
                  ? 'bg-[#0F233A] text-white border-[#0F233A]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* LEGEND STRIP */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
          <span><strong>1..11</strong> Étapes</span>
          <span>⛷️ Stations</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#059669] inline-block" /> $0 Nuit Gratuite</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#0891B2] inline-block" /> $0 Parking Jour Ski</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5] inline-block" /> 🎿 Lot Pistes Payant</span>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#0F766E] inline-block" /> 🚐 RV Park 30A</span>
          <span>💧 Vidange · 🔥 Propane</span>
          <span>🍔 Burgers · 🍺 IPA</span>
          <span>🦬 Faune (multi = bison)</span>
          <span>⛔ Alertes / Éviter</span>
        </div>

        {/* EXPORT GOOGLE MAPS & MAPS.ME */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => exportScenarioToKml(activeScenario, false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Exporter .KML (Google Maps &amp; Maps.me)
            </button>
            <button
              onClick={() => exportScenarioToGpx(activeScenario, false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              Exporter .GPX (Maps.me)
            </button>
            <button
              onClick={() => downloadStandaloneOfflineRoadbook(activeScenario, false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Hors-ligne .HTML
            </button>
            <a
              href={gMapsParts.outboundUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F233A] font-bold"
            >
              <MapIcon className="w-3.5 h-3.5 text-sky-600" />
              Google Maps Aller
            </a>
            <a
              href={gMapsParts.returnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F233A] font-bold"
            >
              <MapIcon className="w-3.5 h-3.5 text-amber-600" />
              Retour
            </a>
          </div>
          <button
            onClick={() => setShowExportHelp((v) => !v)}
            className="text-[11px] font-bold text-sky-700 hover:underline cursor-pointer"
          >
            {showExportHelp ? 'Masquer l’aide import' : '? Comment importer dans Maps.me / Google Maps'}
          </button>
        </div>

        {showExportHelp && (
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3 text-[11px] text-sky-950 space-y-1">
            <div><strong>Maps.me / Organic Maps (100% hors ligne) :</strong> téléchargez le <strong>.KML</strong> ou <strong>.GPX</strong>, ouvrez le fichier sur iPhone/Android → choisir <em>Maps.me / Organic Maps</em> (pensez à télécharger les cartes Alberta, Montana, Wyoming, Idaho et Utah en Wi-Fi).</div>
            <div><strong>Google My Maps :</strong> sur PC, allez sur <em>mymaps.google.com → Créer une carte → Importer le .KML</em> pour retrouver tous les calques (Stations, RV Gratuits $0, Vidanges, Restos) dans Google Maps sur téléphone.</div>
          </div>
        )}
      </div>

      {/* AIRBNB SPLIT-VIEW: LEFT PHOTO LIST (lg+) + LEAFLET MAP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT VISUAL LIST (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden h-[68vh] min-h-[500px]">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-600 bg-slate-50/70">
            <span>{visibleEntities.length} points sur la carte</span>
            <span>Cliquez pour zoomer</span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {visibleEntities.map((entry) => {
              const isSelected =
                selected &&
                ((selected.kind === 'resort' && entry.entity.kind === 'resort' && selected.item.id === entry.entity.item.id) ||
                  (selected.kind === 'rv' && entry.entity.kind === 'rv' && selected.item.id === entry.entity.item.id) ||
                  (selected.kind === 'place' && entry.entity.kind === 'place' && selected.item.id === entry.entity.item.id));
              return (
                <button
                  key={entry.key}
                  onClick={() => handleSelectFromSidebar(entry)}
                  className={`w-full text-left rounded-2xl border p-2.5 flex items-center gap-3 transition cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50 border-sky-400 shadow-xs'
                      : 'bg-white border-slate-200/80 hover:border-sky-300'
                  }`}
                >
                  <img
                    src={assetUrl(entry.image)}
                    alt={entry.title}
                    loading="lazy"
                    decoding="async"
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-slate-200"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold text-sky-700 truncate">{entry.badge}</div>
                    <div className="text-xs font-extrabold text-[#0F233A] truncate mt-0.5">
                      {entry.title}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">{entry.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* MAP + PHOTO DETAIL DRAWER */}
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs bg-white h-[68vh] min-h-[480px]">
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* LEGEND (iOverlander 7 couleurs RV + Catégories) */}
          <div className="hidden sm:flex flex-wrap items-center gap-2.5 absolute bottom-3 left-3 right-12 z-[400] bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl px-3 py-1.5 text-[10px] font-semibold text-slate-700 shadow-sm w-fit max-w-[92%]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0F233A] inline-block" /> Stations
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#059669] inline-block" /> Gratuit ($0) / Faune
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0891B2] inline-block" /> Lot Jour $0
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5] inline-block" /> Lot Navette
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E] inline-block" /> RV Park Payant
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0284C7] inline-block" /> Vidange
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C] inline-block" /> Propane / Resto
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D97706] inline-block" /> IPA / Burger
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] inline-block" /> Alerte ⛔
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-0.5 border-t-2 border-dashed border-amber-600 inline-block" /> Détour RV
            </span>
          </div>

          {/* DETAIL DRAWER WITH HERO PHOTO */}
          {selected && (
            <div className="fixed inset-x-3 bottom-[72px] lg:absolute lg:inset-auto lg:top-3 lg:left-3 lg:bottom-12 lg:w-[370px] z-[920] lg:z-[500] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col max-h-[58dvh] lg:max-h-full overflow-hidden">
              {/* HERO PHOTO HEADER */}
              <div className="relative h-32 sm:h-40 shrink-0 bg-slate-200">
                <img
                  src={assetUrl(
                    selected.kind === 'resort'
                      ? selected.item.heroImage
                      : selected.item.image
                  )}
                  alt={selected.item.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Fermer la fiche"
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                  {selected.kind === 'resort' && (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-sky-500/85 text-[10px] font-bold mb-1">
                      🏔️ Station Mountain Collective · {selected.item.state}
                    </span>
                  )}
                  {selected.kind === 'rv' && (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-600/85 text-[10px] font-bold mb-1">
                      {RV_CATEGORY_META[selected.item.category].emoji}{' '}
                      {RV_CATEGORY_META[selected.item.category].label}
                    </span>
                  )}
                  {selected.kind === 'place' && (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-amber-600/85 text-[10px] font-bold mb-1">
                      {PLACE_CATEGORY_META[selected.item.category].emoji}{' '}
                      {PLACE_CATEGORY_META[selected.item.category].label}
                    </span>
                  )}
                  <h3 className="text-base font-extrabold leading-snug">{selected.item.name}</h3>
                </div>
              </div>

              <div className="p-4 overflow-y-auto space-y-3 text-xs leading-relaxed">
                {selected.kind === 'resort' && (
                  <>
                    <p className="text-slate-700">{selected.item.tagline}</p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl bg-sky-50 p-2">
                        <div className="text-[10px] text-sky-700 font-semibold">Neige Fév.</div>
                        <div className="font-mono-tech font-bold text-sm text-[#0F233A]">
                          {selected.item.snowFebCm} cm
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-100 p-2">
                        <div className="text-[10px] text-slate-600 font-semibold">Dénivelé</div>
                        <div className="font-mono-tech font-bold text-sm text-[#0F233A]">
                          {selected.item.verticalM} m
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-100 p-2">
                        <div className="text-[10px] text-slate-600 font-semibold">Surface</div>
                        <div className="font-mono-tech font-bold text-sm text-[#0F233A]">
                          {selected.item.skiableHectares} ha
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-amber-950">
                      <strong>🚐 Accès RV :</strong> {selected.item.rvAccess.overnightRule}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => onOpenResort(selected.item.id)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#0F233A] text-white font-bold text-xs hover:bg-[#1b3a5c] cursor-pointer"
                      >
                        Photos &amp; Plan des pistes
                      </button>
                      <a
                        href={`tel:${selected.item.phone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500"
                        title={selected.item.phone}
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={selected.item.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-sky-600 text-white font-bold text-xs hover:bg-sky-500"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        Maps
                      </a>
                    </div>
                  </>
                )}

                {selected.kind === 'rv' && (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      {selected.item.pricingType !== 'warning' && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            selected.item.isFree ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white'
                          }`}
                        >
                          {selected.item.isFree ? '✅ GRATUIT ($0)' : '💳 PAYANT'}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                          WINTER_STATUS_META[selected.item.winterStatus].badgeClass
                        }`}
                      >
                        {WINTER_STATUS_META[selected.item.winterStatus].label}
                      </span>
                      <span className="font-semibold text-slate-700">{selected.item.priceEstimate}</span>
                      {selected.item.verified && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            selected.item.verified.status === 'call'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {selected.item.verified.status === 'call' ? '📞 À confirmer' : '✅ Vérifié'}
                        </span>
                      )}
                    </div>
                    {(selected.item.quietHours || selected.item.maxNights || selected.item.requiresOwnChains) && (
                      <div className="flex flex-wrap gap-1">
                        {selected.item.quietHours && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                            🔇 {selected.item.quietHours}
                          </span>
                        )}
                        {selected.item.maxNights && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                            ⏱️ Max {selected.item.maxNights} nuits
                          </span>
                        )}
                        {selected.item.requiresOwnChains && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                            ⛓️ Chaînes obligatoires
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-slate-700">{selected.item.summary}</p>
                    <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-2.5 space-y-1 text-[11px] text-slate-700">
                      <div className="text-[10px] font-extrabold uppercase text-emerald-900">
                        Inclus / Exclu :
                      </div>
                      {selected.item.includedAmenities.map((inc, idx) => (
                        <div key={idx}>{inc}</div>
                      ))}
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-slate-700">
                      <strong>iOverlander :</strong> {selected.item.ioverlanderNotes}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {selected.item.services.map((srv) => (
                        <span
                          key={srv}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
                        >
                          {srv}
                        </span>
                      ))}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{selected.item.address}</span>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <a
                        href={selected.item.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-600 text-white font-bold text-xs hover:bg-sky-500"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        Google Maps
                      </a>
                      {selected.item.phone && (
                        <a
                          href={`tel:${selected.item.phone.replace(/[^+\d]/g, '')}`}
                          className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {selected.item.phone}
                        </a>
                      )}
                    </div>
                  </>
                )}

                {selected.kind === 'place' && (
                  <>
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="font-semibold">{ZONE_LABELS[selected.item.zone]}</span>
                      <span className="font-mono-tech font-bold text-[#0F233A]">
                        {selected.item.priceLevel}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="font-bold text-sky-800">{selected.item.specialty}</div>
                      <div className="flex flex-wrap gap-1">
                        {selected.item.closedDays?.includes(3) && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                            ⛔ Fermé mercredi
                          </span>
                        )}
                        {selected.item.verified && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              selected.item.verified.status === 'call'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}
                          >
                            {selected.item.verified.status === 'call' ? '📞 À confirmer' : '✅ Vérifié'}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-slate-700">{selected.item.description}</p>
                    {selected.item.wildlife && selected.item.wildlife.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {selected.item.wildlife.map((ani) => (
                          <span
                            key={ani}
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200"
                          >
                            {ani}
                          </span>
                        ))}
                      </div>
                    )}
                    {selected.item.winterAccessNote && (
                      <div className="rounded-xl bg-sky-50 border border-sky-200 p-2 text-sky-950 text-[11px]">
                        ❄️ <strong>Accès hiver :</strong> {selected.item.winterAccessNote}
                      </div>
                    )}
                    <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-2.5 text-amber-950 flex gap-2">
                      {selected.item.category === 'avoid' ? (
                        <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                      ) : (
                        <Sparkles className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                      )}
                      <span>{selected.item.redditVerdict}</span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      <strong>🚐 Parking MH-A :</strong> {selected.item.rvParkingNote}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <a
                        href={selected.item.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-600 text-white font-bold text-xs hover:bg-sky-500"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Google Maps
                      </a>
                      {selected.item.phone && (
                        <a
                          href={`tel:${selected.item.phone.replace(/[^+\d]/g, '')}`}
                          className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Appeler
                        </a>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
