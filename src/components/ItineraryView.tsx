import { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  ExternalLink,
  FileText,
  Fuel,
  Gauge,
  Map as MapIcon,
  MapPin,
  Phone,
  Printer,
  Route,
  Snowflake,
  Upload,
  Utensils,
} from 'lucide-react';
import { getDayLogistics } from '../data/dayLogistics';
import { ITINERARY_SCENARIOS } from '../data/itineraries';
import { RENTAL_INFO } from '../data/rentalInfo';
import { RESORTS } from '../data/resorts';
import { RV_SPOTS } from '../data/rvSpots';
import { assetUrl } from '../utils/assetUrl';
import { exportScenarioToGpx, exportScenarioToKml } from '../utils/mapExport';
import { downloadStandaloneOfflineRoadbook } from '../utils/offlineExport';
import { TrailMapLightbox } from './TrailMapLightbox';

interface ItineraryViewProps {
  activeScenarioId: string;
  onSelectScenario: (id: string) => void;
  useAlpineSafeDetour: boolean;
  onToggleAlpineDetour: (val: boolean) => void;
  dayNotes: Record<string, string>;
  onUpdateDayNote: (key: string, note: string) => void;
  completedDays: Record<string, boolean>;
  onToggleDayCompleted: (key: string) => void;
  customResorts: Record<string, string>;
  onChangeDayResort: (key: string, resortId: string) => void;
  onOpenResort: (resortId: string) => void;
  onExportJson: () => void;
  onImportJson: (jsonStr: string) => void;
}

export function ItineraryView({
  activeScenarioId,
  onSelectScenario,
  useAlpineSafeDetour,
  onToggleAlpineDetour,
  dayNotes,
  onUpdateDayNote,
  completedDays,
  onToggleDayCompleted,
  customResorts,
  onChangeDayResort,
  onOpenResort,
  onExportJson,
  onImportJson,
}: ItineraryViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeDayNum, setActiveDayNum] = useState<number>(1);
  const [expandAllDays, setExpandAllDays] = useState<boolean>(false);
  const [lightbox, setLightbox] = useState<{
    imageUrl: string;
    title: string;
    subtitle?: string;
    officialUrl?: string;
  } | null>(null);

  const scenario =
    ITINERARY_SCENARIOS.find((s) => s.id === activeScenarioId) ?? ITINERARY_SCENARIOS[0];

  const totalKm = scenario.days.reduce((sum, d) => {
    const useAlt = useAlpineSafeDetour && d.altDistanceKm !== undefined;
    return sum + (useAlt ? d.altDistanceKm! : d.distanceKm);
  }, 0);

  const kmMargin = RENTAL_INFO.includedKm.totalKm - totalKm;
  const kmPct = Math.min(100, Math.round((totalKm / RENTAL_INFO.includedKm.totalKm) * 100));

  return (
    <div className="space-y-6">
      {/* SCENARIO SELECTOR */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#0F233A] flex items-center gap-2">
              <Route className="w-5 h-5 text-sky-600" />
              🗓️ Planificateur Visuel Jour par Jour (19 Févr. → 1er Mars 2027)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Chaque étape affiche les photos de la station, les pistes célèbres, le plan des pistes et les arrêts
              du jour.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              onClick={() => exportScenarioToKml(scenario, useAlpineSafeDetour)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              title="Exporter itinéraire + tous les points pour Google My Maps et Maps.me"
            >
              <MapIcon className="w-3.5 h-3.5" />
              .KML (Google/Maps.me)
            </button>
            <button
              onClick={() => exportScenarioToGpx(scenario, useAlpineSafeDetour)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
              title="Exporter en GPX pour Maps.me / Organic Maps"
            >
              <Compass className="w-3.5 h-3.5" />
              .GPX
            </button>
            <button
              onClick={() => downloadStandaloneOfflineRoadbook(scenario, useAlpineSafeDetour)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold cursor-pointer"
              title="Télécharger un fichier Roadbook complet utilisable 100% hors-ligne"
            >
              <FileText className="w-3.5 h-3.5" />
              Hors-ligne .HTML
            </button>
            <button
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              JSON
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Importer
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                file.text().then(onImportJson);
                e.target.value = '';
              }}
            />
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F233A] hover:bg-[#19375a] text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimer Roadbook
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {ITINERARY_SCENARIOS.map((sc) => {
            const active = sc.id === scenario.id;
            const scKm = sc.days.reduce(
              (s, d) => s + (useAlpineSafeDetour && d.altDistanceKm ? d.altDistanceKm : d.distanceKm),
              0
            );
            const freeNightsCount = sc.days.filter(
              (d) => RV_SPOTS.find((rv) => rv.id === d.rvSpotId)?.isFree
            ).length;
            return (
              <button
                key={sc.id}
                onClick={() => onSelectScenario(sc.id)}
                className={`text-left rounded-2xl border p-4 transition cursor-pointer flex flex-col justify-between ${
                  active
                    ? 'bg-sky-50/80 border-sky-500 ring-2 ring-sky-500/20'
                    : 'bg-slate-50/60 border-slate-200 hover:border-sky-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        active ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {sc.badge}
                    </span>
                    <span className="font-mono-tech text-xs font-bold text-[#0F233A]">
                      ~{scKm.toLocaleString('fr-FR')} km · {sc.totalSkiDays}j ski
                    </span>
                  </div>
                  {sc.cardImage && (
                    <div className="mb-2.5 space-y-1.5">
                      <div className="rounded-xl overflow-hidden aspect-[16/9] border border-slate-200 bg-slate-900">
                        <img
                          src={assetUrl(sc.cardImage)}
                          alt={sc.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      {sc.memeQuote && (
                        <div className="rounded-lg bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-amber-200 leading-tight">
                          {sc.memeQuote}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="text-sm font-bold text-[#0F233A]">{sc.name}</div>
                  <div className="text-xs text-sky-800 font-medium mt-0.5">{sc.subtitle}</div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{sc.summary}</p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200/80 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-extrabold">
                      🎟️ {sc.decisionMatrix.mountainCollectiveIncluded}
                    </span>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-[10px] font-extrabold">
                      🌙 {freeNightsCount}/{sc.days.length} nuits GRATUITES ($0)
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#0F233A] leading-snug">
                    🏆 {sc.decisionMatrix.bestAdvantage}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    🚗 Max : {sc.decisionMatrix.maxDriveDayLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* DECISION MATRIX PANEL FOR ACTIVE SCENARIO */}
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F233A]">
              🎯 En un clin d’œil : Choisir « {scenario.name} »
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-extrabold">
              🎟️ {scenario.decisionMatrix.mountainCollectiveIncluded}
            </span>
          </div>

          {scenario.cardImage && (
            <div className="flex flex-col sm:flex-row items-center gap-3 rounded-xl bg-slate-900 text-white p-3">
              <img
                src={assetUrl(scenario.cardImage)}
                alt={scenario.name}
                loading="lazy"
                decoding="async"
                className="w-full sm:w-48 h-28 rounded-lg object-cover object-center shrink-0"
              />
              <div className="space-y-1 text-center sm:text-left">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  🎬 {scenario.name} · {scenario.badge}
                </div>
                {scenario.memeQuote && (
                  <p className="text-sm font-bold text-white leading-snug">{scenario.memeQuote}</p>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3">
              <div className="text-xs font-extrabold text-emerald-950 mb-1.5">✅ Ce que vous faites</div>
              <ul className="space-y-1 text-xs text-emerald-950/90">
                {scenario.decisionMatrix.whatYouDo.map((item, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-rose-50/60 border border-rose-200 p-3">
              <div className="text-xs font-extrabold text-rose-950 mb-1.5">⏭️ Ce que vous laissez de côté</div>
              <ul className="space-y-1 text-xs text-rose-950/90">
                {scenario.decisionMatrix.whatYouSkip.map((item, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-rose-500 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl bg-white border border-slate-200 p-2.5">
              <div className="text-[10px] font-bold uppercase text-sky-700">🏆 Principal avantage</div>
              <div className="text-[#0F233A] font-semibold mt-0.5">{scenario.decisionMatrix.bestAdvantage}</div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-2.5">
              <div className="text-[10px] font-bold uppercase text-amber-700">⚖️ Compromis principal</div>
              <div className="text-[#0F233A] font-semibold mt-0.5">{scenario.decisionMatrix.mainTradeoff}</div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">🚗 Étape max &amp; Conducteur</div>
              <div className="text-[#0F233A] font-bold mt-0.5">{scenario.decisionMatrix.maxDriveDayLabel}</div>
              <div className="text-[11px] text-slate-600 mt-0.5">{scenario.decisionMatrix.driverAdvice}</div>
            </div>
          </div>
        </div>

        {/* KM BAR + TETON PASS SWITCH */}
        <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-[#0F233A]">
                <Gauge className="w-4 h-4 text-sky-600" />
                Compteur kilométrique vs Devis CanaDream (3 900 km inclus)
              </span>
              <span className={`font-mono-tech ${kmMargin >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {totalKm.toLocaleString('fr-FR')} / 3 900 km (
                {kmMargin >= 0 ? `+${kmMargin} km de marge` : `${Math.abs(kmMargin)} km en sus`})
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  kmMargin >= 0 ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
                style={{ width: `${kmPct}%` }}
              />
            </div>
          </div>

            <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-950 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={useAlpineSafeDetour}
                onChange={(e) => onToggleAlpineDetour(e.target.checked)}
                className="w-4 h-4 accent-amber-600 rounded"
              />
              <span>🛡️ Contourner Teton Pass par Alpine (+120 km RV Safe)</span>
            </label>
          </div>
          <p className="mt-2.5 text-[11px] text-slate-500">
            📐 Distances routières réelles vérifiées (OSRM) · ⏱️ Durées majorées de <strong>+20 à +30 %</strong> pour un camping-car MH-A de 9,1 m sur routes hivernales.
          </p>
        </section>

      {/* STICKY J1..J11 SELECTOR & ACCORDION CONTROL */}
      <div className="sticky top-[68px] z-[500] rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 no-print">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
          {scenario.days.map((d) => {
            const isSelected = activeDayNum === d.dayNumber;
            const useAlt = useAlpineSafeDetour && Boolean(d.altDistanceKm);
            const dKm = useAlt ? d.altDistanceKm! : d.distanceKm;
            const dRes = Boolean(customResorts[`${scenario.id}-d${d.dayNumber}`] ?? d.defaultResortId);
            const hasRisk = dKm >= 700 || (dRes && dKm >= 500);
            return (
              <button
                key={d.dayNumber}
                onClick={() => {
                  setActiveDayNum(d.dayNumber);
                  setExpandAllDays(false);
                  document
                    .getElementById(`itinerary-day-${d.dayNumber}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap border transition cursor-pointer inline-flex items-center gap-1 ${
                  isSelected && !expandAllDays
                    ? 'bg-[#0F233A] text-white border-[#0F233A]'
                    : hasRisk
                      ? 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>J{d.dayNumber}</span>
                {hasRisk && <span className="text-[10px]">🔴</span>}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => setExpandAllDays((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 text-xs font-bold cursor-pointer shrink-0"
        >
          {expandAllDays ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Vue 1 Jour (Compact)
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              Tout déplier ({scenario.days.length}j)
            </>
          )}
        </button>
      </div>

      {/* TIMELINE JOUR PAR JOUR EN PHOTOS */}
      <section className="space-y-4">
        {scenario.days.map((day) => {
          const dayKey = `${scenario.id}-d${day.dayNumber}`;
          const isDone = Boolean(completedDays[dayKey]);
          const useAlt = useAlpineSafeDetour && Boolean(day.altDistanceKm);
          const dist = useAlt ? day.altDistanceKm! : day.distanceKm;
          const driveLabel = useAlt ? day.altDriveTimeLabel! : day.driveTimeLabel;
          const mapsUrl = useAlt && day.altGoogleMapsDirUrl ? day.altGoogleMapsDirUrl : day.googleMapsDirUrl;
          const chosenResortId = customResorts[dayKey] ?? day.defaultResortId ?? '';
          const chosenResort = RESORTS.find((r) => r.id === chosenResortId);
          const rvSpot = RV_SPOTS.find((s) => s.id === day.rvSpotId);
          const logistics = getDayLogistics(day);
          const isExpanded = expandAllDays || activeDayNum === day.dayNumber;
          const highRisk = dist >= 700 || (Boolean(chosenResort) && dist >= 500);
          const heavyDrive = !highRisk && dist >= 500;

          return (
            <article
              id={`itinerary-day-${day.dayNumber}`}
              key={dayKey}
              className={`scroll-mt-36 print-break-inside-avoid rounded-3xl border bg-white overflow-hidden transition ${
                isDone ? 'border-emerald-300 ring-1 ring-emerald-200' : 'border-slate-200/80 shadow-xs'
              }`}
            >
              {/* TOP VISUAL HEADER + PHOTO STRIP */}
              <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-slate-100">
                <div className="lg:col-span-4 relative min-h-[165px] bg-slate-200">
                  <img
                    src={assetUrl(chosenResort ? chosenResort.heroImage : day.heroImage)}
                    alt={day.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover absolute inset-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <button
                      onClick={() => onToggleDayCompleted(dayKey)}
                      title="Marquer cette journée comme validée/réservée"
                      className={`px-3 py-1 rounded-full flex items-center gap-1.5 font-display font-extrabold text-xs border shadow-sm transition cursor-pointer ${
                        isDone
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-white text-[#0F233A] border-white'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : null}
                      <span>Jour {day.dayNumber}</span>
                    </button>
                    <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-bold">
                      {day.dateLabel}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <div className="text-[11px] text-sky-200 font-semibold truncate">
                      {day.from} → {day.to}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8 p-4 sm:p-5 flex flex-col justify-between gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                            logistics.nightIsFree
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                              : 'bg-amber-100 border-amber-300 text-amber-900'
                          }`}
                        >
                          {logistics.nightBadge}
                        </span>
                        {logistics.daySkiParking && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-100 border border-sky-200 text-sky-900">
                            🎿 Parking ski {logistics.daySkiParking.isFree ? 'GRATUIT ($0)' : 'Payant'}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base sm:text-xl font-extrabold text-[#0F233A]">{day.title}</h3>
                      <div className="text-xs text-slate-500 font-medium mt-0.5">
                        {day.from} <ArrowRight className="w-3 h-3 inline mx-0.5" /> {day.to}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {highRisk && (
                        <span className="px-2.5 py-1 rounded-full bg-rose-100 border border-rose-300 text-rose-900 text-[11px] font-extrabold">
                          🔴 {chosenResort ? `Ski + ${dist} km : irréaliste` : `${dist} km RV hiver : risqué`}
                        </span>
                      )}
                      {heavyDrive && (
                        <span className="px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-extrabold">
                          🟠 Grosse étape RV ({dist} km)
                        </span>
                      )}
                      <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 font-mono-tech text-xs font-bold">
                        {dist} km · {driveLabel}
                      </span>
                      {chosenResort && (
                        <button
                          onClick={() =>
                            setLightbox({
                              imageUrl: chosenResort.trailMapImage,
                              title: `Plan des pistes · ${chosenResort.name}`,
                              subtitle: `${chosenResort.liftsCount} remontées · ${chosenResort.verticalM} m dénivelé`,
                              officialUrl: chosenResort.trailMapUrl,
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer no-print"
                        >
                          <MapIcon className="w-3.5 h-3.5 text-sky-400" />
                          Plan Pistes
                        </button>
                      )}
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        Trajet Maps
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      {!expandAllDays && (
                        <button
                          onClick={() => setActiveDayNum(isExpanded ? 0 : day.dayNumber)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer no-print"
                        >
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          {isExpanded ? 'Réduire' : 'Détails'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* COMPACT WILDLIFE & SIGHTS PREVIEW (VISIBLE EVEN COLLAPSED) */}
                  {logistics.wildlife.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-extrabold text-slate-600">🦌 Bêtes sur la route :</span>
                      {logistics.wildlife.map((w) => (
                        <span
                          key={w.species}
                          className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold"
                        >
                          {w.emoji} {w.species} ({w.chance})
                        </span>
                      ))}
                    </div>
                  )}

                  {/* PHOTO THUMBNAIL STRIP FOR THE DAY */}
                  <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
                    {day.spotPhotos.map((sp, i) => (
                      <button
                        key={i}
                        onClick={() =>
                          setLightbox({
                            imageUrl: sp.url,
                            title: `Jour ${day.dayNumber} · ${sp.label}`,
                            subtitle: day.dateLabel,
                          })
                        }
                        className="group shrink-0 relative w-36 h-20 rounded-2xl overflow-hidden border border-slate-200 cursor-pointer bg-slate-100"
                      >
                        <img
                          src={assetUrl(sp.url)}
                          alt={sp.label}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute bottom-1.5 left-2 right-2 text-[10px] font-bold text-white truncate">
                          {sp.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* DETAILS GRID (COLLAPSIBLE) */}
              {isExpanded && (
              <div className="p-4 sm:p-5 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {/* SKI */}
                  <div className="rounded-2xl bg-sky-50/70 border border-sky-200/70 p-3 space-y-1.5">
                    <div className="font-bold text-sky-900 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1">
                        <Snowflake className="w-3.5 h-3.5" />
                        ⛷️ Ski du jour
                      </span>
                      {chosenResort && (
                        <button
                          onClick={() => onOpenResort(chosenResort.id)}
                          className="text-[11px] underline text-sky-700 hover:text-sky-950 cursor-pointer"
                        >
                          Fiche complète
                        </button>
                      )}
                    </div>
                    <p className="text-slate-700 leading-relaxed">{day.skiSummary}</p>
                    <select
                      value={chosenResortId}
                      onChange={(e) => onChangeDayResort(dayKey, e.target.value)}
                      aria-label={`Station skiée jour ${day.dayNumber}`}
                      className="w-full mt-1 px-2.5 py-1.5 rounded-xl bg-white border border-sky-200 text-xs font-semibold text-[#0F233A] no-print"
                    >
                      <option value="">Journée route / sans ski</option>
                      {RESORTS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.shortName} ({r.state})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* NUIT RV & PARKING JOUR SKI */}
                  <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200/70 p-3 space-y-1.5">
                    <div className="font-bold text-emerald-900 flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1">
                        <BedDouble className="w-3.5 h-3.5" />
                        🚐 Dodo &amp; Parking Ski
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          logistics.nightIsFree
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-400 text-slate-950'
                        }`}
                      >
                        {logistics.nightIsFree ? 'GRATUIT ($0)' : 'PAYANT'}
                      </span>
                    </div>
                    <p className="text-slate-800 font-semibold leading-relaxed">{day.rvNightLabel}</p>
                    <p className="text-[11px] text-slate-600">{logistics.nightDistanceNote}</p>
                    {rvSpot && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        <a
                          href={rvSpot.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-emerald-200 text-[11px] font-bold text-sky-700 hover:bg-sky-50"
                        >
                          <MapPin className="w-3 h-3" />
                          Maps Spot
                        </a>
                        {rvSpot.phone && (
                          <a
                            href={`tel:${rvSpot.phone.replace(/[^+\d]/g, '')}`}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-emerald-200 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50"
                          >
                            <Phone className="w-3 h-3" />
                            {rvSpot.phone}
                          </a>
                        )}
                      </div>
                    )}
                    {logistics.freeNightAlt && (
                      <div className="rounded-xl bg-white border border-emerald-200 p-2 text-[11px] space-y-0.5">
                        <div className="font-extrabold text-emerald-800">
                          💡 Option nuit GRATUITE ($0) plus loin : {logistics.freeNightAlt.label}
                        </div>
                        <div className="text-slate-600">{logistics.freeNightAlt.distanceNote}</div>
                        {logistics.freeNightAlt.googleMapsUrl && (
                          <a
                            href={logistics.freeNightAlt.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline pt-0.5"
                          >
                            <MapPin className="w-3 h-3" />
                            Maps Option $0
                          </a>
                        )}
                      </div>
                    )}
                    {logistics.daySkiParking && (
                      <div className="rounded-xl bg-sky-50 border border-sky-200 p-2 text-[11px] space-y-0.5">
                        <div className="font-extrabold text-sky-900">
                          🎿 Parking Jour Pistes : {logistics.daySkiParking.label}
                        </div>
                        <div className="text-sky-950/90">{logistics.daySkiParking.distanceNote}</div>
                        {logistics.daySkiParking.shuttleNote && (
                          <div className="text-slate-600">{logistics.daySkiParking.shuttleNote}</div>
                        )}
                      </div>
                    )}
                    {day.dumpPropaneReminder && (
                      <div className="text-[11px] text-amber-900 bg-amber-100/80 rounded-xl px-2.5 py-1.5 flex items-start gap-1">
                        <Fuel className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                        <span>{day.dumpPropaneReminder}</span>
                      </div>
                    )}
                  </div>

                  {/* MANGER */}
                  <div className="rounded-2xl bg-orange-50/60 border border-orange-200/70 p-3 space-y-1.5">
                    <div className="font-bold text-orange-900 flex items-center gap-1">
                      <Utensils className="w-3.5 h-3.5" />
                      🍔 Bouffe US &amp; 🍺 IPA
                    </div>
                    <p className="text-slate-700 leading-relaxed">{day.foodSummary}</p>
                  </div>

                  {/* A VOIR, ANIMAUX & A EVITER */}
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                    <div className="font-bold text-[#0F233A]">📸 À Voir &amp; 🦌 Bêtes sur la route</div>
                    {logistics.sights.length > 0 && (
                      <div className="space-y-1">
                        {logistics.sights.map((s) => (
                          <div
                            key={s.name}
                            className="rounded-xl bg-white border border-slate-200 p-2 text-[11px] space-y-0.5"
                          >
                            <div className="font-bold text-[#0F233A] flex items-center justify-between gap-1">
                              <span>
                                {s.emoji} {s.name}
                              </span>
                              {s.googleMapsUrl && (
                                <a
                                  href={s.googleMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sky-700 hover:underline shrink-0"
                                >
                                  Maps
                                </a>
                              )}
                            </div>
                            <div className="text-slate-600 leading-snug">{s.note}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-slate-700 leading-relaxed">
                      <strong className="text-emerald-700">À retenir :</strong> {day.seeOnRoute}
                    </p>
                    {logistics.wildlife.length > 0 && (
                      <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-2 space-y-1 text-[11px]">
                        <div className="font-extrabold text-emerald-900">🐾 Animaux espérés sur ce tronçon :</div>
                        {logistics.wildlife.map((w) => (
                          <div key={w.species} className="text-emerald-950 leading-snug">
                            <strong>
                              {w.emoji} {w.species} ({w.chance})
                            </strong>{' '}
                            — {w.where}
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-rose-800 leading-relaxed flex items-start gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600" />
                      <span>{day.avoidOnRoute}</span>
                    </p>
                  </div>
                </div>

                {/* PERSONAL NOTES */}
                <div className="pt-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={dayNotes[dayKey] ?? ''}
                    onChange={(e) => onUpdateDayNote(dayKey, e.target.value)}
                    placeholder="📝 Ajouter une note perso (n° réservation camping, heure bus, courses à faire...)"
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>
              )}
            </article>
          );
        })}
      </section>

      {lightbox && (
        <TrailMapLightbox
          imageUrl={lightbox.imageUrl}
          title={lightbox.title}
          subtitle={lightbox.subtitle}
          officialUrl={lightbox.officialUrl}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
