import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Beer,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Compass,
  DollarSign,
  ExternalLink,
  Gauge,
  Map as MapIcon,
  MapPin,
  Mountain,
  Navigation,
  Phone,
  RefreshCw,
  ShieldAlert,
  Snowflake,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';
import { PLACES } from '../data/places';
import { RENTAL_INFO } from '../data/rentalInfo';
import { RESORTS } from '../data/resorts';
import { RV_SPOTS } from '../data/rvSpots';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { describeWeatherCode } from '../services/weather';
import type { ItineraryScenario, TabId, WeatherForecast } from '../types';
import { assetUrl } from '../utils/assetUrl';
import { WeatherIcon } from './WeatherIcon';

interface DashboardViewProps {
  weatherMap: Record<string, WeatherForecast>;
  weatherLoading: boolean;
  onRefreshWeather: () => void;
  totalTripKm: number;
  activeScenario: ItineraryScenario;
  activeScenarioName: string;
  passUsage: Record<string, [boolean, boolean]>;
  onTogglePassDay: (resortId: string, dayIndex: 0 | 1) => void;
  onOpenResort: (resortId: string) => void;
  onNavigateTab: (tab: TabId) => void;
}

const BOOKING_DEADLINES = [
  {
    id: 'bk-canadream',
    when: 'Dès que possible',
    title: 'Confirmer devis CanaDream MH-A + 2e conducteur',
    detail: 'Devis #SOZ885450-1 (validité 17 déc. 2026) · Ajouter 2e conducteur au comptoir Calgary.',
    urgency: 'high' as const,
  },
  {
    id: 'bk-esta-i94',
    when: 'J-30 à J-7',
    title: 'ESTA ($40/pers.) + I-94 CBP One ($30/pers.)',
    detail: 'Total $350 USD pour 5 personnes · Applis CBP One avant la douane Sweetgrass / Carway.',
    urgency: 'high' as const,
  },
  {
    id: 'bk-jh-mc',
    when: 'J-30+ (Dès ouverture)',
    title: 'Jackson Hole · Réservation dates Mountain Collective',
    detail: 'Compte Jackson Hole séparé + MCP ID requis + cut-off 11h00 le jour J.',
    urgency: 'high' as const,
  },
  {
    id: 'bk-fireside',
    when: 'Nov.–Janv. 2027',
    title: 'Appeler Fireside Resort Wilson (hiver 2027)',
    detail: 'Confirmer place 30A déneigée & accueil MH-A février au +1 307-733-1177.',
    urgency: 'medium' as const,
  },
  {
    id: 'bk-targhee-lot2',
    when: 'J-14 à J-7',
    title: 'Grand Targhee Lot 2 en ligne ($43.20/nuit)',
    detail: 'Moins cher en ligne que $48 sur place · max 5 nuits · chaînes obligatoires · silence 22h–7h.',
    urgency: 'medium' as const,
  },
  {
    id: 'bk-draper-snowbird',
    when: 'J-7 / Mercredi',
    title: 'Mountain Shadows RV Draper & résa ski/loisirs',
    detail: 'Draper 30A (~$55–$65/nuit) · Alta Parking $25 ven–dim · Astoria Hot Springs (fermé merc.) · Traîneau Elk Refuge.',
    urgency: 'low' as const,
  },
];

export function DashboardView({
  weatherMap,
  weatherLoading,
  onRefreshWeather,
  totalTripKm,
  activeScenario,
  activeScenarioName,
  passUsage,
  onTogglePassDay,
  onOpenResort,
  onNavigateTab,
}: DashboardViewProps) {
  const ticketAvgUsd = 290; // Guichet févr. Big Sky / JH / Alta-Snowbird (~$260–$320)
  const passCostTotalUsd = 759 * RENTAL_INFO.passengers; // $3,795 USD pour 5

  const [selectedTodayIdx, setSelectedTodayIdx] = useState<'auto' | number>('auto');
  const [bookingDone, setBookingDone] = useLocalStorage<Record<string, boolean>>(
    'powder_rv_booking_timeline',
    {}
  );

  const todayInfo = useMemo(() => {
    const tripStart = new Date(2027, 1, 19); // 19 fév 2027
    const now = new Date();
    const diffDays = Math.ceil((tripStart.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const autoDayIndex =
      diffDays <= 0 && Math.abs(diffDays) < activeScenario.days.length
        ? Math.abs(diffDays)
        : 0;
    const activeDayIdx = selectedTodayIdx === 'auto' ? autoDayIndex : selectedTodayIdx;
    const day = activeScenario.days[activeDayIdx] ?? activeScenario.days[0];
    const resort = RESORTS.find((r) => r.id === day?.defaultResortId);
    const rvSpot = RV_SPOTS.find((s) => s.id === day?.rvSpotId);
    return { diffDays, activeDayIdx, day, resort, rvSpot };
  }, [activeScenario, selectedTodayIdx]);

  const bookingCompletedCount = Object.values(bookingDone).filter(Boolean).length;

  const favoriteResorts = useMemo(() => RESORTS.filter((r) => r.isFavorite), []);
  const usBonusResorts = useMemo(
    () => RESORTS.filter((r) => !r.isFavorite && r.country === 'USA'),
    []
  );

  const foodHighlights = useMemo(
    () =>
      PLACES.filter((p) =>
        [
          'pl-mountains-walking',
          'pl-cotton-bottom',
          'pl-big-hole-bbq',
          'pl-tf-brewing',
        ].includes(p.id)
      ),
    []
  );

  const totalCheckedDays = useMemo(() => {
    return Object.values(passUsage).reduce(
      (sum, pair) => sum + (pair[0] ? 1 : 0) + (pair[1] ? 1 : 0),
      0
    );
  }, [passUsage]);

  const grossLiftSavingsUsd = totalCheckedDays * RENTAL_INFO.passengers * ticketAvgUsd;
  const netLiftSavingsUsd = grossLiftSavingsUsd - passCostTotalUsd;
  const kmPercent = Math.min(100, Math.round((totalTripKm / RENTAL_INFO.includedKm.totalKm) * 100));
  const kmRemaining = RENTAL_INFO.includedKm.totalKm - totalTripKm;

  return (
    <div className="space-y-8">
      {/* CINEMATIC HERO (APPLE / AIRBNB STYLE) */}
      <section className="relative overflow-hidden rounded-[2rem] bg-[#0F233A] text-white shadow-xl">
        <img
          src={assetUrl('/images/resort-bigsky-1.jpg')}
          alt="Lone Peak Big Sky Montana"
          className="absolute inset-0 w-full h-full object-cover opacity-35 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B192C]/95 via-[#0F233A]/85 to-[#0F233A]/60" />

        <div className="relative p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-semibold">
              ❄️ 19 Févr. → 1er Mars 2027 · 10 Nuits / 11 Jours
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/25 backdrop-blur-md border border-emerald-300/30 text-emerald-100 text-xs font-semibold">
              <Users className="w-3.5 h-3.5" />
              5 Skieurs · Pass Mountain Collective
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 backdrop-blur-md border border-amber-300/30 text-amber-100 text-xs font-semibold">
              🚐 CanaDream MH-A · #{RENTAL_INFO.quoteRef}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-end">
            <div className="lg:col-span-7 space-y-3.5">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                Calgary → US Rockies
                <span className="block text-sky-300 text-xl sm:text-2xl font-semibold mt-1">
                  Roadbook Camping-Car, Poudreuse, 🍺 IPA &amp; 🍔 Grosse Bouffe US
                </span>
              </h1>
              <p className="text-slate-200 text-sm sm:text-base max-w-2xl leading-relaxed">
                Tout votre road trip réuni en un coup d’œil : photos des stations, plans des pistes intégrés, météo
                temps réel, spots iOverlander &amp; vidanges d’hiver, et meilleures adresses Reddit avec liens Google
                Maps directs.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => onNavigateTab('map')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-[#0F233A] hover:bg-sky-50 font-bold text-sm shadow-lg transition cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-sky-600" />
                  Explorer la Carte Interactive
                </button>
                <button
                  onClick={() => onNavigateTab('itinerary')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-sm shadow-lg shadow-sky-950/40 transition cursor-pointer"
                >
                  Itinéraire en photos
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/15 p-4">
                <div className="flex items-center justify-between text-sky-200 text-xs font-medium mb-1">
                  <span>🛣️ Kilométrage</span>
                  <Gauge className="w-4 h-4" />
                </div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold font-mono-tech">
                  {totalTripKm.toLocaleString('fr-FR')} km
                </div>
                <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${kmRemaining >= 0 ? 'bg-emerald-400' : 'bg-rose-400'}`}
                    style={{ width: `${kmPercent}%` }}
                  />
                </div>
                <div className="mt-1.5 text-[11px] text-sky-100/85">
                  {kmRemaining >= 0
                    ? `✅ ${kmRemaining} km de marge / 3 900`
                    : `⚠️ +${Math.abs(kmRemaining)} km en sus`}
                </div>
              </div>

              <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/15 p-4">
                <div className="flex items-center justify-between text-emerald-200 text-xs font-medium mb-1">
                  <span>🎿 Économie NETTE Pass</span>
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold font-mono-tech text-emerald-300">
                  {netLiftSavingsUsd >= 0 ? '+' : ''}${netLiftSavingsUsd.toLocaleString('en-US')}
                </div>
                <div className="mt-1 text-[11px] text-sky-100/90">
                  Brut ${grossLiftSavingsUsd.toLocaleString('en-US')} − ${passCostTotalUsd.toLocaleString('en-US')} (5 pass)
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-200/90">
                  {totalCheckedDays}j × 5 · guichet ~${ticketAvgUsd} USD/j
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MODE AUJOURD'HUI (COCKPIT JOUR J) + TIMELINE RÉSERVATIONS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sky-700">
                <Navigation className="w-3.5 h-3.5" />
                Mode « Aujourd’hui » · {activeScenario.name}
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F233A] mt-0.5">
                {todayInfo.diffDays > 0
                  ? `⏳ J-${todayInfo.diffDays} avant Calgary · Aperçu Étape ${todayInfo.day.dayNumber}`
                  : `🚐 En direct · Jour ${todayInfo.day.dayNumber} (${todayInfo.day.dateLabel})`}
              </h2>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
              {activeScenario.days.map((d, idx) => (
                <button
                  key={d.dayNumber}
                  onClick={() => setSelectedTodayIdx(idx)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer shrink-0 ${
                    todayInfo.activeDayIdx === idx
                      ? 'bg-[#0F233A] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  J{d.dayNumber}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-sky-800">{todayInfo.day.dateLabel}</div>
                <div className="text-base font-extrabold text-[#0F233A]">{todayInfo.day.title}</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  {todayInfo.day.from} → {todayInfo.day.to} ·{' '}
                  <strong className="font-mono-tech">{todayInfo.day.distanceKm} km</strong> ({todayInfo.day.driveTimeLabel})
                </div>
              </div>
              <a
                href={todayInfo.day.googleMapsDirUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shrink-0"
              >
                <MapPin className="w-3.5 h-3.5" />
                Trajet Maps
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1.5">
                <div className="font-extrabold text-[#0F233A] flex items-center justify-between">
                  <span>⛷️ Station / Activité</span>
                  {todayInfo.resort && (
                    <button
                      onClick={() => onOpenResort(todayInfo.resort!.id)}
                      className="text-sky-700 hover:underline font-bold cursor-pointer"
                    >
                      Ouvrir {todayInfo.resort.shortName} →
                    </button>
                  )}
                </div>
                <p className="text-slate-600 leading-relaxed">{todayInfo.day.skiSummary}</p>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1.5">
                <div className="font-extrabold text-emerald-900">🚐 Dodo RV ce soir</div>
                <p className="text-slate-700 font-semibold">{todayInfo.day.rvNightLabel}</p>
                {todayInfo.rvSpot && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={todayInfo.rvSpot.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 font-bold"
                    >
                      <MapPin className="w-3 h-3" />
                      Maps Spot
                    </a>
                    {todayInfo.rvSpot.phone && (
                      <a
                        href={`tel:${todayInfo.rvSpot.phone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold"
                      >
                        <Phone className="w-3 h-3" />
                        {todayInfo.rvSpot.phone}
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {todayInfo.day.dumpPropaneReminder && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-950 font-semibold">
                💧🔥 {todayInfo.day.dumpPropaneReminder}
              </div>
            )}
          </div>
        </div>

        {/* TIMELINE RÉSERVATIONS & ÉCHÉANCES */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-[#0F233A] flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-sky-600" />
              Timeline Réservations
            </h2>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
              {bookingCompletedCount} / {BOOKING_DEADLINES.length} faits
            </span>
          </div>
          <div className="space-y-2">
            {BOOKING_DEADLINES.map((bk) => {
              const checked = Boolean(bookingDone[bk.id]);
              return (
                <label
                  key={bk.id}
                  className={`flex items-start gap-2.5 rounded-2xl border p-2.5 text-xs cursor-pointer transition ${
                    checked
                      ? 'bg-emerald-50/70 border-emerald-200 opacity-80'
                      : bk.urgency === 'high'
                        ? 'bg-rose-50/50 border-rose-200 hover:bg-rose-50'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => setBookingDone((prev) => ({ ...prev, [bk.id]: !prev[bk.id] }))}
                    className="w-4 h-4 mt-0.5 accent-emerald-600 rounded shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-extrabold text-[#0F233A] ${checked ? 'line-through' : ''}`}>
                        {bk.title}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 shrink-0">
                        {bk.when}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{bk.detail}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 STATIONS COUPS DE CŒUR — AIRBNB PHOTO CARDS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F233A] flex items-center gap-2">
              <Snowflake className="w-5 h-5 text-sky-600" />
              Vos 4 Stations Coups de Cœur · Météo Live &amp; Plans Intégrés
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Cliquez sur une station pour voir ses galeries photos, le plan HD 450%, les restos IPA et la faune
              locale.{' '}
              <span className="text-sky-700 font-semibold">
                Météo Open-Meteo calculée à l’altitude mi-montagne (automatique en févr. 2027, sans clé API).
              </span>
            </p>
          </div>
          <button
            onClick={onRefreshWeather}
            disabled={weatherLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
            Rafraîchir météo
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {favoriteResorts.map((resort) => {
            const w = weatherMap[resort.id];
            const desc = w ? describeWeatherCode(w.currentWeatherCode) : null;
            return (
              <div
                key={resort.id}
                className="group rounded-3xl bg-white border border-slate-200/80 hover:border-sky-300 shadow-xs hover:shadow-xl transition-all duration-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* AIRBNB HERO PHOTO */}
                  <div
                    onClick={() => onOpenResort(resort.id)}
                    className="relative aspect-[16/10] overflow-hidden cursor-pointer bg-slate-200"
                  >
                    <img
                      src={assetUrl(resort.heroImage)}
                      alt={resort.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                    {/* Top badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[11px] font-bold">
                        ❄️ {resort.snowFebCm} cm / févr.
                      </span>
                      {w && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#0F233A] text-xs font-mono-tech font-bold shadow-xs">
                          <WeatherIcon code={w.currentWeatherCode} className="w-3.5 h-3.5" />
                          {w.currentTempC}°C
                        </span>
                      )}
                    </div>

                    {/* Bottom overlay title */}
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <div className="text-[11px] font-semibold text-sky-200 uppercase tracking-wider">
                        {resort.state}
                      </div>
                      <h3 className="text-lg font-extrabold leading-tight">{resort.name}</h3>
                    </div>
                  </div>

                  {/* CARD BODY */}
                  <div className="p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-2xl bg-slate-50 p-2.5">
                        <div className="text-[10px] uppercase tracking-wide text-slate-500 font-bold">
                          Neige 7 jours
                        </div>
                        <div className="font-mono-tech text-base font-extrabold text-sky-700">
                          {w ? `+${w.next7DaysSnowCm} cm` : '—'}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {desc ? desc.label : 'Open-Meteo'}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-sky-50/80 p-2.5">
                        <div className="text-[10px] uppercase tracking-wide text-sky-800 font-bold">
                          Dénivelé / Taille
                        </div>
                        <div className="font-mono-tech text-base font-extrabold text-[#0F233A]">
                          {resort.verticalM} m
                        </div>
                        <div className="text-[11px] text-sky-900/80">
                          {resort.skiableAcres.toLocaleString('fr-FR')} acres
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{resort.tagline}</p>

                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {!resort.snowboardAllowed && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
                          🚫 Skis Only
                        </span>
                      )}
                      {resort.id === 'jackson-hole' && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                          ⚠️ Résa obligatoire
                        </span>
                      )}
                      {resort.id === 'grand-targhee' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                          🚐 Nuit RV Lot 2 OK
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                        🗺️ Plan intégré
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onOpenResort(resort.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-700 hover:text-sky-900 cursor-pointer"
                  >
                    Photos, pistes &amp; plan
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={resort.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                  >
                    <MapPin className="w-3 h-3" />
                    Maps
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* BANDEAU 🍺 IPA & 🍔 GROSSE BOUFFE US (SÉLECTION REDDIT) */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F233A] flex items-center gap-2">
              <Beer className="w-5 h-5 text-amber-500" />
              Sélection Spéciale Groupe : 🍺 Brasseries IPA &amp; 🍔 Grosse Bouffe US
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Nos 4 temples locaux plébiscités sur Reddit entre le Montana, le Wyoming et l’Utah.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('places')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F233A] hover:bg-[#1a3a5e] text-white text-xs font-bold cursor-pointer"
          >
            <Utensils className="w-3.5 h-3.5" />
            Toutes les adresses ({PLACES.length})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {foodHighlights.map((place) => (
            <div
              key={place.id}
              className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50/40 flex flex-col justify-between hover:shadow-md transition"
            >
              <div>
                <div className="relative aspect-[16/10] bg-slate-200">
                  <img
                    src={assetUrl(place.image)}
                    alt={place.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-bold">
                    {place.city}
                  </span>
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-extrabold text-[#0F233A]">{place.name}</h3>
                  <p className="text-xs text-amber-900 font-semibold mt-1">{place.specialty}</p>
                </div>
              </div>
              <div className="px-3.5 pb-3.5 flex items-center gap-2">
                <a
                  href={place.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Google Maps
                </a>
                {place.phone && (
                  <a
                    href={`tel:${place.phone.replace(/[^+\d]/g, '')}`}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    title={place.phone}
                  >
                    📞
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ALERTES CRITIQUES */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="rounded-3xl bg-rose-50 border border-rose-200 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-rose-800 font-bold text-sm mb-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              ⚠️ Jackson Hole : Résa Obligatoire
            </div>
            <p className="text-xs text-rose-900/85 leading-relaxed">
              Le pass Mountain Collective exige de réserver vos dates exactes sur jacksonhole.com à l’avance. Sans
              réservation, accès refusé !
            </p>
          </div>
          <button
            onClick={() => onOpenResort('jackson-hole')}
            className="mt-3 text-xs font-bold text-rose-700 hover:text-rose-900 inline-flex items-center gap-1 cursor-pointer"
          >
            Voir fiche Jackson Hole <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="rounded-3xl bg-amber-50 border border-amber-200 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm mb-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              🎿 Alta : Skis Only &amp; Bus UTA 994
            </div>
            <p className="text-xs text-amber-950/85 leading-relaxed">
              Snowboards interdits à Alta (voisin Snowbird OK). Ne montez pas le canyon SR-210 avec le MH-A : prenez le
              bus UTA (CS1 / CS2 / 994, <strong>$5/trajet/pers. — non inclus Mountain Collective</strong>) depuis Draper/Sandy.
            </p>
          </div>
          <button
            onClick={() => onOpenResort('alta')}
            className="mt-3 text-xs font-bold text-amber-800 hover:text-amber-950 inline-flex items-center gap-1 cursor-pointer"
          >
            Stratégie Alta / Snowbird <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="rounded-3xl bg-sky-50 border border-sky-200 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sky-900 font-bold text-sm mb-1.5">
              <Mountain className="w-4 h-4 shrink-0" />
              💧 Teton Pass &amp; Vidanges Hiver
            </div>
            <p className="text-xs text-sky-950/85 leading-relaxed">
              Certification WY22 Safe Pass requise (&gt;10 000 lbs). Si neige : contournez par Alpine ! Bornes de vidange
              publiques fermées en février : appelez toujours avant.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('rv')}
            className="mt-3 text-xs font-bold text-sky-700 hover:text-sky-950 inline-flex items-center gap-1 cursor-pointer"
          >
            Annuaire Vidanges &amp; MH-A <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="rounded-3xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm mb-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              🚐 Devis CanaDream : 2 Points Clés
            </div>
            <p className="text-xs text-emerald-950/85 leading-relaxed">
              1 seul conducteur inscrit sur le devis (ajoutez-en un 2e au comptoir !) et expiration le{' '}
              <strong>17 déc. 2026 à 10h39 MST</strong>. Faites les courses fraîches APRÈS la douane US.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('rv')}
            className="mt-3 text-xs font-bold text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1 cursor-pointer"
          >
            Checklist &amp; Contrat MH-A <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* TRACKER PASS MOUNTAIN COLLECTIVE + COMPARATIF RAPIDE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-extrabold text-[#0F233A]">🎟️ Tracker Pass Mountain Collective</h2>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-100 text-sky-800">
              {totalCheckedDays} jours prévus
            </span>
          </div>
          <p className="text-xs text-slate-600 mb-4 leading-relaxed">
            Chaque membre possède <strong>2 jours gratuits par station</strong> (sans blackout dates) + 50 % sur les
            jours suivants. Cochez vos jours prévus pour calculer l’économie du groupe.
          </p>

          <div className="space-y-2.5">
            {[...favoriteResorts, ...usBonusResorts].map((r) => {
              const pair = passUsage[r.id] ?? [false, false];
              return (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 px-3 py-2 bg-slate-50/70"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={assetUrl(r.heroImage)}
                      alt={r.shortName}
                      loading="lazy"
                      decoding="async"
                      className="w-10 h-10 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-[#0F233A] truncate">{r.shortName}</span>
                        {r.reservationRequired && r.id === 'jackson-hole' && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
                            Résa
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{r.state}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {[0, 1].map((idx) => {
                      const active = pair[idx as 0 | 1];
                      return (
                        <button
                          key={idx}
                          onClick={() => onTogglePassDay(r.id, idx as 0 | 1)}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            active
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                              : 'bg-white text-slate-600 border-slate-300 hover:border-sky-400'
                          }`}
                        >
                          J{idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* COMPARATEUR RAPIDE */}
        <section className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-extrabold text-[#0F233A]">📊 Comparateur Express des Stations US</h2>
            <span className="text-xs text-slate-500">Itinéraire actif : {activeScenarioName}</span>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3">Station</th>
                  <th className="py-2.5 px-2">Neige Fév.</th>
                  <th className="py-2.5 px-2">Dénivelé</th>
                  <th className="py-2.5 px-2">Surface</th>
                  <th className="py-2.5 px-2">Snowboard</th>
                  <th className="py-2.5 pl-2">Nuit / Accès RV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {[...favoriteResorts, ...usBonusResorts].map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => onOpenResort(r.id)}
                    className="hover:bg-sky-50/70 transition cursor-pointer"
                  >
                    <td className="py-3 pr-3 font-bold text-[#0F233A]">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={assetUrl(r.heroImage)}
                          alt={r.shortName}
                          loading="lazy"
                          decoding="async"
                          className="w-9 h-9 rounded-lg object-cover shrink-0"
                        />
                        <div>
                          <div>{r.shortName}</div>
                          <div className="font-normal text-[11px] text-slate-500">{r.state}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 font-mono-tech font-semibold text-sky-700">
                      {r.snowFebCm} cm
                      <div className="text-[10px] text-slate-400">({r.snowAnnualCm} cm/an)</div>
                    </td>
                    <td className="py-3 px-2 font-mono-tech">{r.verticalM} m</td>
                    <td className="py-3 px-2 font-mono-tech">{r.skiableHectares.toLocaleString('fr-FR')} ha</td>
                    <td className="py-3 px-2">
                      {r.snowboardAllowed ? (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                          ✅ OK
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-semibold">
                          🚫 Skis Only
                        </span>
                      )}
                    </td>
                    <td className="py-3 pl-2 text-slate-600">
                      {r.id === 'grand-targhee' && (
                        <span className="font-semibold text-emerald-700">🚐 Lot 2 officiel (~$45)</span>
                      )}
                      {r.id === 'big-sky' && 'Dormir à Bozeman + Skyline'}
                      {r.id === 'jackson-hole' && 'Stilson + START / Fireside'}
                      {r.id === 'alta' && 'Draper + Bus UTA 994'}
                      {r.id === 'snowbird' && 'Draper + Bus UTA 994'}
                      {r.id === 'snowbasin' && 'Parking RV géant gratuit'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              💡 Note : <strong>Whistler Blackcomb</strong> est sur l’Epic Pass (non inclus Mountain Collective), mais{' '}
              <strong>Banff Sunshine &amp; Lake Louise</strong> sont gratuits avec votre pass !
            </span>
            <button
              onClick={() => onOpenResort('big-sky')}
              className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5" />
              Voir les plans des pistes
            </button>
          </div>
        </section>
      </div>

      {/* BANDEAU ACCÈS SIMULATEUR BUDGET DÉDIÉ */}
      <section className="rounded-3xl bg-gradient-to-r from-[#0F233A] to-[#1a3a5e] text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
            <Calculator className="w-4 h-4" />
            Page Budget Dédiée · 5 Personnes
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold">
            💰 Simulateur Budget Complet : Courses vs Restos, RV Parks vs Autonomie &amp; Pass
          </h2>
          <p className="text-xs sm:text-sm text-sky-100/90">
            Intègre votre devis CanaDream (<strong>CAD ${RENTAL_INFO.pricing.totalCad.toLocaleString('en-US')}</strong>)
            + <strong>{totalTripKm.toLocaleString('fr-FR')} km</strong> de l’itinéraire actif avec conversion CAD / USD / EUR par skieur.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={() => onNavigateTab('budget')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-[#0F233A] hover:bg-sky-50 font-extrabold text-sm shadow-md cursor-pointer"
          >
            <DollarSign className="w-4 h-4 text-emerald-600" />
            Ouvrir le Simulateur Budget
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={RENTAL_INFO.pickup.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-sky-200 hover:text-white underline"
          >
            Dépôt Calgary <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
