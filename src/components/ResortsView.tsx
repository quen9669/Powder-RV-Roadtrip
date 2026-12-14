import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Beer,
  Bus,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Flame,
  Info,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Mountain,
  Phone,
  ShieldAlert,
  Snowflake,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trees,
  Utensils,
  XCircle,
} from 'lucide-react';
import { PLACES } from '../data/places';
import { RESORTS } from '../data/resorts';
import { RV_SPOTS } from '../data/rvSpots';
import { describeWeatherCode } from '../services/weather';
import { assetUrl } from '../utils/assetUrl';
import type { WeatherForecast } from '../types';
import { PLACE_CATEGORY_META, RV_CATEGORY_META, WINTER_STATUS_META } from '../utils/labels';
import { InteractivePisteMap } from './InteractivePisteMap';
import { TrailMapLightbox } from './TrailMapLightbox';
import { WeatherIcon } from './WeatherIcon';

interface ResortsViewProps {
  selectedResortId: string;
  onSelectResort: (id: string) => void;
  weatherMap: Record<string, WeatherForecast>;
}

type ResortSubTab = 'overview' | 'runs' | 'rv' | 'eat_see' | 'tips';

export function ResortsView({
  selectedResortId,
  onSelectResort,
  weatherMap,
}: ResortsViewProps) {
  const [subTab, setSubTab] = useState<ResortSubTab>('overview');
  const [trailMapMode, setTrailMapMode] = useState<'hd' | 'interactive'>('hd');
  const [rvSubFilter, setRvSubFilter] = useState<'all' | 'free' | 'paid' | 'services'>('all');
  const [eatSeeFilter, setEatSeeFilter] = useState<
    'all' | 'food' | 'groceries' | 'ski_shop' | 'parks_see' | 'avoid'
  >('all');
  const [lightboxData, setLightboxData] = useState<{
    imageUrl: string;
    title: string;
    subtitle?: string;
    officialUrl?: string;
  } | null>(null);

  const currentIdx = useMemo(() => {
    const idx = RESORTS.findIndex((r) => r.id === selectedResortId);
    return idx >= 0 ? idx : 0;
  }, [selectedResortId]);

  const resort = RESORTS[currentIdx] ?? RESORTS[0];
  const prevResort = RESORTS[(currentIdx - 1 + RESORTS.length) % RESORTS.length];
  const nextResort = RESORTS[(currentIdx + 1) % RESORTS.length];

  const weather = weatherMap[resort.id];

  const zoneRvSpots = useMemo(
    () =>
      RV_SPOTS.filter(
        (s) =>
          s.zone === resort.zone ||
          (resort.id === 'snowbasin' && s.zone === 'slc_cottonwoods') ||
          (resort.id === 'grand-targhee' && s.id === 'rv-flying-j-idaho-falls-free')
      ),
    [resort]
  );

  const filteredZoneRvSpots = useMemo(() => {
    switch (rvSubFilter) {
      case 'free':
        return zoneRvSpots.filter((s) => s.isFree);
      case 'paid':
        return zoneRvSpots.filter((s) => s.pricingType === 'paid');
      case 'services':
        return zoneRvSpots.filter((s) => s.category === 'dump_station' || s.category === 'propane');
      default:
        return zoneRvSpots;
    }
  }, [zoneRvSpots, rvSubFilter]);

  const zonePlaces = useMemo(
    () =>
      PLACES.filter(
        (p) =>
          p.zone === resort.zone ||
          (resort.id === 'snowbasin' &&
            (p.id === 'pl-crystal-hot-springs' || p.id === 'pl-shop-diamond-peak')) ||
          (resort.id === 'grand-targhee' && p.zone === 'jackson')
      ),
    [resort]
  );

  const filteredZonePlaces = useMemo(() => {
    switch (eatSeeFilter) {
      case 'food':
        return zonePlaces.filter((p) =>
          ['restaurant', 'ipa_brewery', 'american_food', 'apres_ski', 'breakfast'].includes(p.category)
        );
      case 'groceries':
        return zonePlaces.filter((p) => p.category === 'groceries');
      case 'ski_shop':
        return zonePlaces.filter((p) => p.category === 'ski_shop');
      case 'parks_see':
        return zonePlaces.filter((p) =>
          ['national_park', 'hot_springs', 'see'].includes(p.category)
        );
      case 'avoid':
        return zonePlaces.filter((p) => p.category === 'avoid');
      default:
        return zonePlaces;
    }
  }, [zonePlaces, eatSeeFilter]);

  const tipBadgeClass = (source: string) => {
    switch (source) {
      case 'Reddit':
        return 'bg-orange-100 text-orange-900 border-orange-300';
      case 'iOverlander':
        return 'bg-teal-100 text-teal-900 border-teal-300';
      case 'SkiTalk':
        return 'bg-sky-100 text-sky-900 border-sky-300';
      case 'Powder.com':
      case 'SnowBrains':
        return 'bg-indigo-100 text-indigo-900 border-indigo-300';
      case 'Campendium':
      case 'The Dyrt':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      default:
        return 'bg-slate-200 text-slate-900 border-slate-300';
    }
  };

  const levelBadgeClass = (level: string) => {
    switch (level) {
      case 'Légende':
        return 'bg-rose-100 text-rose-900 border-rose-300';
      case 'Expert':
        return 'bg-slate-900 text-white border-slate-900';
      case 'Avancé':
        return 'bg-sky-100 text-sky-900 border-sky-300';
      default:
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    }
  };

  return (
    <div className="space-y-5">
      {/* VISUAL RESORT SELECTOR STRIP — ALL 8 VISIBLE + PREV/NEXT BUTTONS */}
      <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            🏔️ 8 Stations Mountain Collective ({currentIdx + 1} / {RESORTS.length}) · Toutes cliquables
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onSelectResort(prevResort.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0F233A] cursor-pointer"
              title={`Station précédente : ${prevResort.shortName}`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{prevResort.shortName}</span>
              <span className="sm:hidden">Précédente</span>
            </button>
            <button
              onClick={() => onSelectResort(nextResort.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0F233A] hover:bg-[#19385b] text-xs font-bold text-white cursor-pointer"
              title={`Station suivante : ${nextResort.shortName}`}
            >
              <span className="hidden sm:inline">Suivante : {nextResort.shortName}</span>
              <span className="sm:hidden">Suivante ({nextResort.shortName})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {RESORTS.map((r) => {
            const active = r.id === resort.id;
            return (
              <button
                key={r.id}
                onClick={() => onSelectResort(r.id)}
                className={`flex items-center gap-2.5 pr-3 pl-1.5 py-1.5 rounded-2xl border text-left transition cursor-pointer min-w-0 ${
                  active
                    ? 'bg-[#0F233A] text-white border-[#0F233A] shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300'
                }`}
              >
                <img
                  src={assetUrl(r.heroImage)}
                  alt={r.shortName}
                  className="w-10 h-10 rounded-xl object-cover shrink-0 bg-slate-200"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-xs font-bold truncate">
                    {r.isFavorite && <span className={active ? 'text-amber-300' : 'text-amber-500'}>★</span>}
                    <span className="truncate">{r.shortName}</span>
                  </div>
                  <div className={`text-[10px] truncate ${active ? 'text-sky-200' : 'text-slate-500'}`}>
                    {r.snowFebCm} cm/févr · {r.state}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RESORT CINEMATIC HEADER */}
      <section className="rounded-[2rem] bg-white border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="relative bg-[#0F233A] text-white">
          <img
            src={assetUrl(resort.heroImage)}
            alt={resort.name}
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B192C] via-[#0F233A]/75 to-[#0F233A]/45" />

          <div className="relative p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold">
                  {resort.badgeLabel}
                </span>
                {!resort.snowboardAllowed && (
                  <span className="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold">
                    🚫 SKIS UNIQUEMENT
                  </span>
                )}
                {resort.reservationRequired && (
                  <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-bold">
                    {resort.id === 'jackson-hole'
                      ? '⚠️ RÉSERVATION PASS OBLIGATOIRE'
                      : '⚠️ RÉSA PARKING VEN–DIM'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() =>
                    setLightboxData({
                      imageUrl: resort.trailMapImage,
                      title: `Plan des pistes · ${resort.name}`,
                      subtitle: `${resort.liftsCount} remontées · ${resort.skiableAcres.toLocaleString('fr-FR')} acres`,
                      officialUrl: resort.trailMapUrl,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#0F233A] hover:bg-sky-50 text-xs font-extrabold shadow-sm cursor-pointer"
                >
                  <MapIcon className="w-3.5 h-3.5 text-sky-600" />
                  Plan des Pistes Zoomable
                </button>
                <a
                  href={`tel:${resort.phone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {resort.phone}
                </a>
                <a
                  href={resort.roadConditionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Routes 511
                </a>
                <a
                  href={resort.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Google Maps
                </a>
              </div>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold">{resort.name}</h2>
            <p className="text-sky-100/95 text-sm mt-2 max-w-3xl leading-relaxed">{resort.description}</p>

            {/* PHOTO GALLERY STRIP */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
              {resort.gallery.map((photo, idx) => (
                <button
                  key={idx}
                  onClick={() =>
                    setLightboxData({
                      imageUrl: photo.url,
                      title: `${resort.name} — Photo ${idx + 1}`,
                      subtitle: photo.caption,
                    })
                  }
                  className="group relative aspect-[16/9] rounded-2xl overflow-hidden border border-white/20 text-left cursor-pointer bg-slate-900"
                >
                  <img
                    src={assetUrl(photo.url)}
                    alt={photo.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5 text-[11px] font-semibold text-white line-clamp-1">
                    {photo.caption}
                  </div>
                </button>
              ))}
            </div>

            {/* KEY METRICS */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-5">
              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/15 p-3">
                <div className="text-[10px] uppercase text-sky-200 font-semibold">❄️ Neige Fév.</div>
                <div className="font-mono-tech text-lg font-bold">{resort.snowFebCm} cm</div>
                <div className="text-[11px] text-sky-200/80">~{resort.snowFebIn}&quot; / mois</div>
              </div>
              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/15 p-3">
                <div className="text-[10px] uppercase text-sky-200 font-semibold">🌨️ Cumul An</div>
                <div className="font-mono-tech text-lg font-bold">{resort.snowAnnualCm} cm</div>
                <div className="text-[11px] text-sky-200/80">{resort.snowAnnualIn}&quot; / an</div>
              </div>
              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/15 p-3">
                <div className="text-[10px] uppercase text-sky-200 font-semibold">⛰️ Dénivelé</div>
                <div className="font-mono-tech text-lg font-bold">{resort.verticalM} m</div>
                <div className="text-[11px] text-sky-200/80">{resort.verticalFt} ft</div>
              </div>
              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/15 p-3">
                <div className="text-[10px] uppercase text-sky-200 font-semibold">🏔️ Sommet</div>
                <div className="font-mono-tech text-lg font-bold">{resort.elevationTopM} m</div>
                <div className="text-[11px] text-sky-200/80">Base {resort.elevationBaseM} m</div>
              </div>
              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/15 p-3">
                <div className="text-[10px] uppercase text-sky-200 font-semibold">📐 Surface</div>
                <div className="font-mono-tech text-lg font-bold">
                  {resort.skiableHectares.toLocaleString('fr-FR')} ha
                </div>
                <div className="text-[11px] text-sky-200/80">
                  {resort.skiableAcres.toLocaleString('fr-FR')} acres
                </div>
              </div>
              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/15 p-3">
                <div className="text-[10px] uppercase text-sky-200 font-semibold">🚡 Remontées</div>
                <div className="font-mono-tech text-lg font-bold">{resort.liftsCount}</div>
                <div className="text-[11px] text-sky-200/80">
                  {resort.id === 'whistler-blackcomb' ? 'Epic Pass (hors MC)' : 'Pass MC 2j gratuits'}
                </div>
              </div>
            </div>

            {/* BANDEAU AVANT DE PARTIR CE MATIN */}
            <div className="mt-4 rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 p-3 flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <div className="font-extrabold text-sky-200 uppercase tracking-wider text-[11px]">
                🌅 Avant de partir ce matin :
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full font-bold ${
                    resort.mcReservation === 'required'
                      ? 'bg-rose-500/85 text-white'
                      : 'bg-emerald-500/80 text-white'
                  }`}
                >
                  {resort.mcReservation === 'required'
                    ? '🎟️ MC : Résa obligatoire (compte JH + MCP ID)'
                    : resort.id === 'whistler-blackcomb'
                      ? '💳 Hors Mountain Collective (Epic / Guichet)'
                      : '🎟️ MC : Accès direct sans résa'}
                </span>
                {resort.tramIncluded === false && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 font-extrabold">
                    🚡 Tram Lone Peak NON inclus (Autocharge)
                  </span>
                )}
                <a
                  href={resort.avalancheUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/90 hover:bg-amber-400 text-slate-950 font-extrabold"
                >
                  🏔️ Bulletin {resort.avalancheCenterName}
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={resort.roadConditionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold"
                >
                  🛣️ Routes 511
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* SUB-NAVIGATION */}
        <div className="border-b border-slate-200 bg-slate-50/70 px-3 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview', label: '❄️ Météo, Faune & 🍺 IPA' },
            { id: 'runs', label: `🗺️ Plan HD & Pistes (${resort.signatureRuns.length})` },
            { id: 'rv', label: `🚐 Camping-Car & Vidanges (${zoneRvSpots.length})` },
            { id: 'eat_see', label: `🍔 Restos, Courses & Parcs (${zonePlaces.length})` },
            { id: 'tips', label: `🔥 Sources (${resort.communityTips.length}) & Faune` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id as ResortSubTab)}
              className={`px-3.5 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer ${
                subTab === t.id
                  ? 'border-sky-600 text-sky-700 bg-white'
                  : 'border-transparent text-slate-600 hover:text-[#0F233A]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* SUB-TAB BODY */}
        <div className="p-5 sm:p-6">
          {subTab === 'overview' && (
            <div className="space-y-6">
              {/* Mountain Collective Rule Banner */}
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-sky-800">
                    🎟️ Règle Pass Mountain Collective · Remontées : {resort.liftsBreakdown}
                  </div>
                  <div className="text-sm font-bold text-[#0F233A] mt-0.5">
                    {resort.mountainCollectiveRule}
                  </div>
                  <p className="text-xs text-slate-700 mt-1">{resort.reservationNote}</p>
                </div>
                <a
                  href={resort.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F233A] text-white text-xs font-bold hover:bg-[#19385b]"
                >
                  Site officiel <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* LIVE WEATHER + 7-DAY FORECAST */}
              <div className="rounded-2xl border border-slate-200 p-4 sm:p-5 bg-slate-50/50">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-base font-bold text-[#0F233A] flex items-center gap-2">
                      <Snowflake className="w-4 h-4 text-sky-600" />
                      Prévisions Live 7 Jours (Open-Meteo · Alt. {weather?.elevationUsedM ?? resort.elevationMidM} m) vs Climat Février
                    </h3>
                    <p className="text-xs text-slate-600">
                      Climat février habituel : <strong>{resort.avgTempFebC}</strong> · {resort.snowQuality}
                    </p>
                  </div>
                  {weather && (
                    <div className="flex items-center gap-3 bg-white px-3.5 py-2 rounded-xl border border-slate-200">
                      <WeatherIcon code={weather.currentWeatherCode} className="w-5 h-5" />
                      <div className="text-xs">
                        <div className="font-bold text-[#0F233A]">
                          Actuel : {weather.currentTempC}°C · {describeWeatherCode(weather.currentWeatherCode).label}
                        </div>
                        <div className="text-slate-500">
                          Vent {weather.currentWindKmh} km/h · Cumul 7j :{' '}
                          <strong className="text-sky-700">+{weather.next7DaysSnowCm} cm</strong>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {weather ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                    {weather.daily.map((d) => {
                      const dateObj = new Date(d.date + 'T12:00:00');
                      const dayLabel = dateObj.toLocaleDateString('fr-FR', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                      });
                      return (
                        <div
                          key={d.date}
                          className="rounded-xl bg-white border border-slate-200 p-2.5 text-center flex flex-col items-center gap-1"
                        >
                          <div className="text-[11px] font-bold text-slate-700 capitalize">{dayLabel}</div>
                          <WeatherIcon code={d.weatherCode} className="w-5 h-5 my-0.5" />
                          <div className="font-mono-tech text-xs font-bold text-[#0F233A]">
                            {d.tempMinC}° / {d.tempMaxC}°
                          </div>
                          <div
                            className={`text-[11px] font-mono-tech font-bold px-2 py-0.5 rounded-full ${
                              d.snowfallSumCm >= 5
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {d.snowfallSumCm > 0 ? `+${d.snowfallSumCm} cm` : '0 cm'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 py-4">Chargement des prévisions Open-Meteo…</div>
                )}

                <div className="mt-3 rounded-xl bg-white/90 border border-slate-200 px-3 py-2 text-[11px] text-slate-600 flex items-start gap-2">
                  <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Fonctionnement en février 2027 :</strong> Ces 7 jours sont interrogés en direct via
                    Open-Meteo (`&amp;elevation={resort.elevationMidM}` m, modèle haute précision montagne, sans clé API ni
                    expiration). Sur place en février 2027, l’app affichera automatiquement les vraies prévisions de
                    vos jours de ski dès qu’elle aura du réseau (et met en cache 30 min hors ligne).
                  </span>
                </div>
              </div>

              {/* WILDLIFE NEARBY */}
              <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-4 sm:p-5">
                <h3 className="text-base font-bold text-emerald-950 flex items-center gap-2 mb-3">
                  <Trees className="w-4 h-4 text-emerald-600" />
                  🦌 Faune sauvage à observer autour de {resort.shortName} en février
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {resort.wildlifeNearby.map((w, idx) => (
                    <div key={idx} className="rounded-xl bg-white border border-emerald-200/80 p-3">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-extrabold text-emerald-950">{w.species}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {w.februaryChance}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{w.where}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* IPA & GROSSE BOUFFE US HIGHLIGHTS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4 sm:p-5">
                  <h3 className="text-base font-bold text-amber-950 flex items-center gap-2 mb-3">
                    <Beer className="w-4 h-4 text-amber-600" />
                    🍺 Bières Craft &amp; IPA du coin
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-amber-950/90">
                    {resort.ipaAndFoodHighlights.beers.map((b, i) => (
                      <li key={i} className="rounded-xl bg-white/80 p-2.5 border border-amber-200/70">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-orange-50/70 border border-orange-200 p-4 sm:p-5">
                  <h3 className="text-base font-bold text-orange-950 flex items-center gap-2 mb-3">
                    <Utensils className="w-4 h-4 text-orange-600" />
                    🍔 Grosse Bouffe US &amp; Tables cultes
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-orange-950/90">
                    {resort.ipaAndFoodHighlights.comfortFood.map((f, i) => (
                      <li key={i} className="rounded-xl bg-white/80 p-2.5 border border-orange-200/70">
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* PROS & CONS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-4 sm:p-5">
                  <h3 className="text-base font-bold text-emerald-900 flex items-center gap-2 mb-3">
                    <ThumbsUp className="w-4 h-4" />
                    Avantages (Pourquoi on l’adore)
                  </h3>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-emerald-950/90">
                    {resort.pros.map((p, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-rose-50/60 border border-rose-200 p-4 sm:p-5">
                  <h3 className="text-base font-bold text-rose-900 flex items-center gap-2 mb-3">
                    <ThumbsDown className="w-4 h-4" />
                    Inconvénients &amp; Contraintes
                  </h3>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-rose-950/90">
                    {resort.cons.map((c, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {subTab === 'runs' && (
            <div className="space-y-6">
              {/* MODE SWITCHER: HD OFFICIAL MAP vs INTERACTIVE OPENSNOWMAP */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-100/90 p-2 border border-slate-200">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setTrailMapMode('hd')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      trailMapMode === 'hd'
                        ? 'bg-[#0F233A] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white'
                    }`}
                  >
                    🗺️ Plan Officiel HD (Zoom 450%)
                  </button>
                  <button
                    onClick={() => setTrailMapMode('interactive')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      trailMapMode === 'interactive'
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white'
                    }`}
                  >
                    🎿 Carte Pistes Interactive (OpenSnowMap)
                  </button>
                </div>
                <span className="text-[11px] text-slate-500 px-2">
                  Astuce : utilisez la carte interactive pour zoomer à l’infini sur chaque télésiège et couloir.
                </span>
              </div>

              {trailMapMode === 'hd' ? (
                <div className="rounded-3xl border border-slate-200 overflow-hidden bg-slate-50">
                  <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white">
                    <div>
                      <h3 className="text-base font-extrabold text-[#0F233A] flex items-center gap-2">
                        <MapIcon className="w-4 h-4 text-sky-600" />
                        Plan des Pistes Haute Définition · {resort.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Fichier HD local (2400px+ / officiel) · Cliquez pour ouvrir la visionneuse Zoom 450% + Glisser.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setLightboxData({
                            imageUrl: resort.trailMapImage,
                            title: `Plan des pistes HD · ${resort.name}`,
                            subtitle: `${resort.liftsCount} remontées · ${resort.skiableAcres.toLocaleString('fr-FR')} acres`,
                            officialUrl: resort.trailMapUrl,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F233A] text-white text-xs font-bold hover:bg-[#1b3a5c] cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        Plein écran &amp; Zoom 450%
                      </button>
                      <a
                        href={resort.trailMapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                      >
                        Portail officiel <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      setLightboxData({
                        imageUrl: resort.trailMapImage,
                        title: `Plan des pistes HD · ${resort.name}`,
                        subtitle: `${resort.liftsCount} remontées · ${resort.skiableAcres.toLocaleString('fr-FR')} acres`,
                        officialUrl: resort.trailMapUrl,
                      })
                    }
                    className="block w-full cursor-zoom-in relative group bg-slate-100"
                  >
                    <img
                      src={assetUrl(resort.trailMapImage)}
                      alt={`Plan des pistes ${resort.name}`}
                      className="w-full max-h-[520px] object-contain mx-auto"
                    />
                    <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-black/75 text-white text-xs font-bold opacity-90 group-hover:opacity-100">
                      🔍 Cliquer pour zoomer jusqu’à 450%
                    </span>
                  </button>
                </div>
              ) : (
                <InteractivePisteMap
                  resortName={resort.name}
                  lat={resort.coords.lat}
                  lng={resort.coords.lng}
                  elevationSummary={`${resort.elevationBaseM} m → ${resort.elevationTopM} m · ${resort.liftsCount} remontées`}
                />
              )}

              {/* TERRAIN SPLIT BAR */}
              <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/60">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <h3 className="text-sm font-bold text-[#0F233A]">Répartition des Pistes du Domaine</h3>
                  <span className="text-xs font-semibold text-sky-800">{resort.bestRunsByVibe}</span>
                </div>
                <div className="h-4 w-full rounded-full overflow-hidden flex text-[10px] font-bold text-white">
                  <div
                    style={{ width: `${resort.terrainSplit.beginner}%` }}
                    className="bg-emerald-500 flex items-center justify-center"
                  >
                    {resort.terrainSplit.beginner > 8 && `${resort.terrainSplit.beginner}%`}
                  </div>
                  <div
                    style={{ width: `${resort.terrainSplit.intermediate}%` }}
                    className="bg-sky-600 flex items-center justify-center"
                  >
                    {resort.terrainSplit.intermediate}%
                  </div>
                  <div
                    style={{ width: `${resort.terrainSplit.advanced}%` }}
                    className="bg-slate-800 flex items-center justify-center"
                  >
                    {resort.terrainSplit.advanced}%
                  </div>
                  <div
                    style={{ width: `${resort.terrainSplit.expert}%` }}
                    className="bg-rose-600 flex items-center justify-center"
                  >
                    {resort.terrainSplit.expert > 6 && `${resort.terrainSplit.expert}%`}
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 mt-2.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Vert ({resort.terrainSplit.beginner}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-600" /> Bleu ({resort.terrainSplit.intermediate}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-800" /> Noir ({resort.terrainSplit.advanced}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> Double Noir / Couloirs (
                    {resort.terrainSplit.expert}%)
                  </span>
                </div>
              </div>

              {/* POWDER STRATEGY */}
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
                <h3 className="text-sm font-bold text-sky-900 flex items-center gap-2 mb-1.5">
                  <Mountain className="w-4 h-4" />
                  ❄️ Stratégie Journée Idéale (Mode Poudreuse)
                </h3>
                <p className="text-xs sm:text-sm text-sky-950/90 leading-relaxed">{resort.powderStrategy}</p>
              </div>

              {/* SIGNATURE RUNS */}
              <div>
                <h3 className="text-base font-bold text-[#0F233A] mb-3">
                  Pistes &amp; Secteurs Mythiques Associés
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {resort.signatureRuns.map((run) => (
                    <div
                      key={run.name}
                      className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-[#0F233A]">{run.name}</h4>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold border ${levelBadgeClass(
                              run.level
                            )}`}
                          >
                            {run.level}
                          </span>
                        </div>
                        <div className="text-[11px] text-sky-700 font-semibold mt-0.5">
                          Secteur : {run.sector} · Remontée : {run.lift}
                        </div>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">{run.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {subTab === 'rv' && (
            <div className="space-y-5">
              {resort.rvAccess.criticalAlert && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-rose-950 font-medium">
                    {resort.rvAccess.criticalAlert}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs sm:text-sm">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                  <div className="font-bold text-[#0F233A] mb-1">🛣️ Accès Route &amp; Cols (MH-A 9 m)</div>
                  <p className="text-slate-700 leading-relaxed">{resort.rvAccess.roadSummary}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                  <div className="font-bold text-[#0F233A] mb-1 flex items-center gap-1.5">
                    <Bus className="w-4 h-4 text-sky-600" />
                    🚌 Navettes Ski &amp; Parking Jour
                  </div>
                  <p className="text-slate-700 leading-relaxed mb-1.5">{resort.rvAccess.dayParking}</p>
                  <p className="text-sky-800 font-medium leading-relaxed">{resort.rvAccess.shuttleInfo}</p>
                </div>
                <div className="md:col-span-2 rounded-2xl bg-amber-50/70 border border-amber-200 p-4">
                  <div className="font-bold text-amber-950 mb-1">🌙 Règle Nuit Camping-Car</div>
                  <p className="text-amber-950/90 leading-relaxed">{resort.rvAccess.overnightRule}</p>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-base font-bold text-[#0F233A]">
                    Spots Camping-Car (Gratuits $0 &amp; Payants), Vidanges &amp; Propane ({filteredZoneRvSpots.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'all', label: `Tout (${zoneRvSpots.length})` },
                      { id: 'free', label: '✅ Gratuits ($0)' },
                      { id: 'paid', label: '💳 Payants' },
                      { id: 'services', label: '💧 Vidanges & Propane' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setRvSubFilter(f.id as typeof rvSubFilter)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                          rvSubFilter === f.id
                            ? 'bg-[#0F233A] text-white border-[#0F233A]'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredZoneRvSpots.map((spot) => (
                    <div
                      key={spot.id}
                      className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-36 bg-slate-200">
                          <img src={assetUrl(spot.image)} alt={spot.name} className="w-full h-full object-cover" />
                          <div className="absolute top-2.5 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-1.5">
                            <div className="flex flex-wrap gap-1">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  RV_CATEGORY_META[spot.category].colorClass
                                }`}
                              >
                                {RV_CATEGORY_META[spot.category].emoji} {RV_CATEGORY_META[spot.category].label}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  WINTER_STATUS_META[spot.winterStatus].badgeClass
                                }`}
                              >
                                {WINTER_STATUS_META[spot.winterStatus].label}
                              </span>
                            </div>
                            {spot.pricingType !== 'warning' && (
                              <span
                                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs ${
                                  spot.isFree ? 'bg-emerald-600 text-white' : 'bg-slate-900/85 text-white'
                                }`}
                              >
                                {spot.isFree ? '✅ GRATUIT ($0)' : '💳 PAYANT'}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="p-4">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <h4 className="text-sm font-bold text-[#0F233A]">{spot.name}</h4>
                            {spot.verified && (
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  spot.verified.status === 'call'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                }`}
                              >
                                {spot.verified.status === 'call' ? '📞 À confirmer' : '✅ Vérifié'}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-1">{spot.summary}</p>
                          {(spot.quietHours || spot.maxNights || spot.requiresOwnChains) && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {spot.quietHours && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                                  🔇 {spot.quietHours}
                                </span>
                              )}
                              {spot.maxNights && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                                  ⏱️ Max {spot.maxNights} nuits
                                </span>
                              )}
                              {spot.requiresOwnChains && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                                  ⛓️ Chaînes obligatoires
                                </span>
                              )}
                            </div>
                          )}
                          <div className="mt-2 rounded-xl bg-emerald-50/60 border border-emerald-200/70 p-2 space-y-1">
                            <div className="text-[10px] font-extrabold uppercase text-emerald-900">
                              Ce qui est inclus / exclu :
                            </div>
                            {spot.includedAmenities.map((inc, idx) => (
                              <div key={idx} className="text-[11px] text-slate-700 leading-snug">
                                {inc}
                              </div>
                            ))}
                          </div>
                          <p className="text-[11px] text-slate-700 bg-slate-50 rounded-xl p-2 mt-2 border border-slate-100">
                            <strong>iOverlander :</strong> {spot.ioverlanderNotes}
                          </p>
                        </div>
                      </div>
                      <div className="px-4 pb-4 flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <span className="text-xs font-semibold text-slate-700">{spot.priceEstimate}</span>
                        <div className="flex items-center gap-2">
                          {spot.phone && (
                            <a
                              href={`tel:${spot.phone.replace(/[^+\d]/g, '')}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              {spot.phone}
                            </a>
                          )}
                          <a
                            href={spot.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-500"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            Maps
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {subTab === 'eat_see' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#0F233A] flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-sky-600" />
                  Adresses Vérifiées · 🍔 Bouffe, 🍺 IPA, 🛒 Supermarchés, 🦌 Parcs &amp; ♨️ Sources
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'Tout' },
                    { id: 'food', label: '🍔/🍺 Restos & IPA' },
                    { id: 'ski_shop', label: '🎿 Ski Shops & Fartage' },
                    { id: 'groceries', label: '🛒 Supermarchés' },
                    { id: 'parks_see', label: '🦌 Parcs & À voir' },
                    { id: 'avoid', label: '⚠️ À éviter' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setEatSeeFilter(f.id as typeof eatSeeFilter)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                        eatSeeFilter === f.id
                          ? 'bg-[#0F233A] text-white border-[#0F233A]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredZonePlaces.map((place) => (
                  <div
                    key={place.id}
                    className={`rounded-2xl border overflow-hidden flex flex-col justify-between ${
                      place.category === 'avoid'
                        ? 'bg-rose-50/60 border-rose-200'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="relative h-44 bg-slate-200">
                        <img src={assetUrl(place.image)} alt={place.name} className="w-full h-full object-cover" />
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                              PLACE_CATEGORY_META[place.category].badgeClass
                            }`}
                          >
                            {PLACE_CATEGORY_META[place.category].label}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-black/60 text-white text-[11px] font-mono-tech font-bold">
                            {place.priceLevel}
                          </span>
                        </div>
                      </div>
                      <div className="p-4">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <h4 className="text-sm font-bold text-[#0F233A] flex items-center gap-1.5">
                            {place.mustDo && <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                            {place.name}
                          </h4>
                          <div className="flex flex-wrap gap-1">
                            {place.closedDays?.includes(3) && (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                                ⛔ Fermé mercredi
                              </span>
                            )}
                            {place.verified && (
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  place.verified.status === 'call'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                }`}
                              >
                                {place.verified.status === 'call' ? '📞 À confirmer' : '✅ Vérifié'}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-[11px] font-bold text-sky-800 mt-0.5">{place.specialty}</div>
                        <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">{place.description}</p>
                        {place.wildlife && place.wildlife.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {place.wildlife.map((ani) => (
                              <span
                                key={ani}
                                className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200"
                              >
                                {ani}
                              </span>
                            ))}
                          </div>
                        )}
                        {place.winterAccessNote && (
                          <div className="text-[11px] text-sky-900 bg-sky-50 border border-sky-200 rounded-xl p-2 mt-2">
                            ❄️ <strong>Accès hiver :</strong> {place.winterAccessNote}
                          </div>
                        )}
                        <div className="text-[11px] text-amber-950 bg-amber-50/90 border border-amber-200/80 rounded-xl p-2 mt-2">
                          {place.redditVerdict}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-2">
                          <strong>🚐 Parking RV :</strong> {place.rvParkingNote}
                        </div>
                      </div>
                    </div>

                    <div className="px-4 pb-4 flex items-center gap-2">
                      <a
                        href={place.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        Maps ({place.city})
                      </a>
                      {place.phone && (
                        <a
                          href={`tel:${place.phone.replace(/[^+\d]/g, '')}`}
                          className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {place.phone}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subTab === 'tips' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5">
                <h3 className="text-base font-bold text-[#0F233A] flex items-center gap-2 mb-3">
                  <Flame className="w-4 h-4 text-orange-500" />
                  Bons plans croisés (Reddit, SkiTalk, iOverlander, Campendium…)
                </h3>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
                  {resort.communityTips.map((tip, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-white border border-slate-200 p-3 leading-relaxed"
                    >
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full border mb-1.5 ${tipBadgeClass(
                          tip.source
                        )}`}
                      >
                        {tip.source}
                      </span>
                      <div>{tip.text}</div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-4 sm:p-5">
                  <h3 className="text-base font-bold text-[#0F233A] flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-sky-600" />
                    Incontournables à faire autour de {resort.shortName}
                  </h3>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-800">
                    {resort.whatToSeeNearby.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 sm:p-5">
                  <h3 className="text-base font-bold text-emerald-950 flex items-center gap-2 mb-3">
                    <Trees className="w-4 h-4 text-emerald-600" />
                    Faune observable en février
                  </h3>
                  <div className="space-y-2">
                    {resort.wildlifeNearby.map((w, idx) => (
                      <div key={idx} className="rounded-xl bg-white border border-emerald-200 p-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2 font-bold text-emerald-950">
                          <span>{w.species}</span>
                          <span className="text-[10px] text-emerald-700">{w.februaryChance}</span>
                        </div>
                        <p className="text-slate-600 mt-0.5">{w.where}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {lightboxData && (
        <TrailMapLightbox
          imageUrl={lightboxData.imageUrl}
          title={lightboxData.title}
          subtitle={lightboxData.subtitle}
          officialUrl={lightboxData.officialUrl}
          onClose={() => setLightboxData(null)}
        />
      )}
    </div>
  );
}
