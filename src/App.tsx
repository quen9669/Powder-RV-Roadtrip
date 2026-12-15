import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Compass,
  Download,
  ExternalLink,
  FileText,
  Gauge,
  LayoutDashboard,
  Map as MapIcon,
  Mountain,
  Route,
  Snowflake,
  Truck,
  Utensils,
  WifiOff,
  X,
} from 'lucide-react';
import { BudgetView } from './components/BudgetView';
import { DashboardView } from './components/DashboardView';
import { ItineraryView } from './components/ItineraryView';
import { MapView } from './components/MapView';
import { PlacesView } from './components/PlacesView';
import { ResortsView } from './components/ResortsView';
import { RvGuideView } from './components/RvGuideView';
import { ITINERARY_SCENARIOS } from './data/itineraries';
import { RENTAL_INFO } from './data/rentalInfo';
import { RESORTS } from './data/resorts';
import { useLocalStorage } from './hooks/useLocalStorage';
import { fetchAllResortsWeather } from './services/weather';
import type { TabId, WeatherForecast } from './types';
import { exportScenarioToGpx, exportScenarioToKml, getGoogleMapsRouteParts } from './utils/mapExport';
import {
  OFFLINE_CACHED_AT_KEY,
  cacheOfflinePack,
  downloadStandaloneOfflineRoadbook,
} from './utils/offlineExport';

const DEFAULT_PASS_USAGE: Record<string, [boolean, boolean]> = {
  'big-sky': [true, true],
  'grand-targhee': [true, true],
  'jackson-hole': [true, true],
  alta: [true, true],
  snowbird: [false, false],
  snowbasin: [false, false],
};

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [selectedResortId, setSelectedResortId] = useState<string>('big-sky');

  const [activeScenarioId, setActiveScenarioId] = useLocalStorage<string>(
    'powder_rv_scenario_id',
    'barbecue-xxl-supreme'
  );
  const [useAlpineSafeDetour, setUseAlpineSafeDetour] = useLocalStorage<boolean>(
    'powder_rv_alpine_detour',
    false
  );
  const [passUsage, setPassUsage] = useLocalStorage<Record<string, [boolean, boolean]>>(
    'powder_rv_pass_usage',
    DEFAULT_PASS_USAGE
  );
  const [dayNotes, setDayNotes] = useLocalStorage<Record<string, string>>('powder_rv_day_notes', {});
  const [completedDays, setCompletedDays] = useLocalStorage<Record<string, boolean>>(
    'powder_rv_completed_days',
    {}
  );
  const [customResorts, setCustomResorts] = useLocalStorage<Record<string, string>>(
    'powder_rv_custom_resorts',
    {}
  );
  const [checklistDone, setChecklistDone] = useLocalStorage<Record<string, boolean>>(
    'powder_rv_checklist',
    {}
  );
  const [showOdoModal, setShowOdoModal] = useState(false);
  const [odoStart, setOdoStart] = useLocalStorage<number>('powder_rv_odo_start', 48500);
  const [odoCurrent, setOdoCurrent] = useLocalStorage<number>('powder_rv_odo_current', 48500);
  const [showOfflineModal, setShowOfflineModal] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineCachedAt, setOfflineCachedAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem(OFFLINE_CACHED_AT_KEY);
    } catch {
      return null;
    }
  });
  const [offlineProgress, setOfflineProgress] = useState<{ done: number; total: number } | null>(null);
  const [offlineStatusMsg, setOfflineStatusMsg] = useState<string>('');

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const [favoritePlaces, setFavoritePlaces] = useLocalStorage<Record<string, boolean>>(
    'powder_rv_fav_places',
    {
      'pl-corral-steakhouse': true,
      'pl-roadhouse-melvin': true,
      'pl-mangy-moose': true,
      'pl-cotton-bottom': true,
      'pl-elk-refuge': true,
    }
  );

  const [weatherMap, setWeatherMap] = useState<Record<string, WeatherForecast>>({});
  const [weatherLoading, setWeatherLoading] = useState(false);

  const loadWeather = useCallback(async (forceRefresh = false) => {
    setWeatherLoading(true);
    try {
      const next = await fetchAllResortsWeather(RESORTS, forceRefresh);
      setWeatherMap(next);
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(false);
  }, [loadWeather]);

  const activeScenario = useMemo(
    () => ITINERARY_SCENARIOS.find((s) => s.id === activeScenarioId) ?? ITINERARY_SCENARIOS[0],
    [activeScenarioId]
  );

  const totalTripKm = useMemo(() => {
    return activeScenario.days.reduce((sum, d) => {
      const useAlt = useAlpineSafeDetour && d.altDistanceKm !== undefined;
      return sum + (useAlt ? d.altDistanceKm! : d.distanceKm);
    }, 0);
  }, [activeScenario, useAlpineSafeDetour]);

  const handleOpenResort = (resortId: string) => {
    setSelectedResortId(resortId);
    setActiveTab('resorts');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePassDay = (resortId: string, dayIndex: 0 | 1) => {
    setPassUsage((prev) => {
      const current = prev[resortId] ?? [false, false];
      const updated: [boolean, boolean] = [current[0], current[1]];
      updated[dayIndex] = !updated[dayIndex];
      return { ...prev, [resortId]: updated };
    });
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      quoteRef: RENTAL_INFO.quoteRef,
      activeScenarioId,
      useAlpineSafeDetour,
      passUsage,
      dayNotes,
      completedDays,
      customResorts,
      checklistDone,
      favoritePlaces,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `powder-rv-roadtrip-${RENTAL_INFO.quoteRef}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.activeScenarioId) setActiveScenarioId(parsed.activeScenarioId);
      if (typeof parsed.useAlpineSafeDetour === 'boolean') {
        setUseAlpineSafeDetour(parsed.useAlpineSafeDetour);
      }
      if (parsed.passUsage) setPassUsage(parsed.passUsage);
      if (parsed.dayNotes) setDayNotes(parsed.dayNotes);
      if (parsed.completedDays) setCompletedDays(parsed.completedDays);
      if (parsed.customResorts) setCustomResorts(parsed.customResorts);
      if (parsed.checklistDone) setChecklistDone(parsed.checklistDone);
      if (parsed.favoritePlaces) setFavoritePlaces(parsed.favoritePlaces);
    } catch {
      alert('Fichier JSON invalide.');
    }
  };

  const navItems: { id: TabId; label: string; mobileLabel: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Accueil', mobileLabel: 'Accueil', icon: LayoutDashboard },
    { id: 'map', label: 'Carte', mobileLabel: 'Carte', icon: MapIcon },
    { id: 'resorts', label: 'Stations', mobileLabel: 'Stations', icon: Mountain },
    { id: 'itinerary', label: 'Itinéraire', mobileLabel: 'Itinéraire', icon: Route },
    { id: 'rv', label: 'RV & Vidanges', mobileLabel: 'RV & Eau', icon: Truck },
    { id: 'places', label: 'Adresses & Parcs', mobileLabel: 'Adresses', icon: Utensils },
    { id: 'budget', label: 'Budget', mobileLabel: 'Budget', icon: Calculator },
  ];

  const mobileNavItems = navItems.filter((i) => i.id !== 'budget');

  const kmOver = totalTripKm > RENTAL_INFO.includedKm.totalKm;
  const odoDrivenKm = Math.max(0, odoCurrent - odoStart);
  const odoRemainingKm = RENTAL_INFO.includedKm.totalKm - odoDrivenKm;
  const odoLowMargin = odoRemainingKm < 300;

  const handleDownloadOfflinePack = async () => {
    setOfflineStatusMsg('');
    setOfflineProgress({ done: 0, total: 1 });
    const res = await cacheOfflinePack((done, total) => setOfflineProgress({ done, total }));
    setOfflineProgress(null);
    if (res.cached > 0) {
      setOfflineCachedAt(new Date().toISOString());
      setOfflineStatusMsg(
        `✅ ${res.cached}/${res.total} fichiers enregistrés dans l’appareil (8 plans HD, fiches stations, spots RV & images).`
      );
    } else {
      setOfflineStatusMsg('⚠️ Cache navigateur indisponible — utilisez le Roadbook HTML ci-dessous.');
    }
  };

  const gMapsParts = useMemo(() => getGoogleMapsRouteParts(activeScenario), [activeScenario]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F9] text-[#0F233A] overflow-x-hidden pb-24 lg:pb-8">
      {/* DESKTOP & MOBILE TOP HEADER */}
      <header className="sticky top-0 z-[900] bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* LOGO */}
          <button
            onClick={() => handleNavigateTab('dashboard')}
            className="flex items-center gap-2 text-left cursor-pointer min-w-0 lg:shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#0F233A] text-white flex items-center justify-center shadow-xs shrink-0">
              <Snowflake className="w-4 h-4 sm:w-5 sm:h-5 text-sky-400" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-sm sm:text-base leading-none text-[#0F233A] truncate">
                <span className="sm:hidden">Powder RV</span>
                <span className="hidden sm:inline">Powder RV Roadtrip</span>
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium mt-0.5 truncate">
                <span className="2xl:hidden">Calgary · Fév. 2027</span>
                <span className="hidden 2xl:inline">Calgary → US Rockies · Fév. 2027</span>
              </div>
            </div>
          </button>

          {/* DESKTOP TABS (Single line at lg+) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Navigation principale">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigateTab(item.id)}
                  className={`inline-flex items-center gap-1 px-2 xl:px-2.5 py-2 rounded-xl text-xs xl:text-[13px] font-bold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#0F233A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0F233A] hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* RIGHT HEADER ACTIONS: OFFLINE PILL + MOBILE BUDGET PILL + KM PILL */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              onClick={() => setShowOfflineModal(true)}
              className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer whitespace-nowrap ${
                !isOnline
                  ? 'bg-amber-100 text-amber-950 border-amber-300'
                  : offlineCachedAt
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
              title="Télécharger Hors-Ligne & Export Google Maps / Maps.me"
            >
              {!isOnline ? (
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Download className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden xl:inline">{!isOnline ? 'Hors-Ligne' : offlineCachedAt ? 'Hors-ligne ✓' : 'Hors-Ligne'}</span>
            </button>

            <button
              onClick={() => handleNavigateTab('budget')}
              className={`lg:hidden inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer whitespace-nowrap ${
                activeTab === 'budget'
                  ? 'bg-[#0F233A] text-white border-[#0F233A]'
                  : 'bg-sky-50 text-sky-900 border-sky-200'
              }`}
              title="Simulateur Budget"
            >
              <Calculator className="w-3.5 h-3.5 shrink-0" />
              <span>Budget</span>
            </button>

            {/* KM INDICATOR & ODOMETER PILL */}
            <button
              onClick={() => setShowOdoModal(true)}
              className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-mono-tech font-bold border cursor-pointer shrink-0 whitespace-nowrap ${
                kmOver || odoLowMargin
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
              title="Compteur Km prévu & suivi odomètre réel MH-A (3 900 km inclus)"
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">{totalTripKm.toLocaleString('fr-FR')} km</span>
              <span className="hidden sm:inline">
                {totalTripKm.toLocaleString('fr-FR')} / 3 900 km
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            weatherMap={weatherMap}
            weatherLoading={weatherLoading}
            onRefreshWeather={() => loadWeather(true)}
            totalTripKm={totalTripKm}
            activeScenario={activeScenario}
            activeScenarioName={activeScenario.name}
            passUsage={passUsage}
            onTogglePassDay={handleTogglePassDay}
            onOpenResort={handleOpenResort}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {activeTab === 'map' && (
          <MapView activeScenario={activeScenario} onOpenResort={handleOpenResort} />
        )}

        {activeTab === 'resorts' && (
          <ResortsView
            selectedResortId={selectedResortId}
            onSelectResort={setSelectedResortId}
            weatherMap={weatherMap}
          />
        )}

        {activeTab === 'itinerary' && (
          <ItineraryView
            activeScenarioId={activeScenarioId}
            onSelectScenario={setActiveScenarioId}
            useAlpineSafeDetour={useAlpineSafeDetour}
            onToggleAlpineDetour={setUseAlpineSafeDetour}
            dayNotes={dayNotes}
            onUpdateDayNote={(key, note) => setDayNotes((p) => ({ ...p, [key]: note }))}
            completedDays={completedDays}
            onToggleDayCompleted={(key) =>
              setCompletedDays((p) => ({ ...p, [key]: !p[key] }))
            }
            customResorts={customResorts}
            onChangeDayResort={(key, resortId) =>
              setCustomResorts((p) => ({ ...p, [key]: resortId }))
            }
            onOpenResort={handleOpenResort}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
          />
        )}

        {activeTab === 'rv' && (
          <RvGuideView
            checklistDone={checklistDone}
            onToggleChecklist={(id) =>
              setChecklistDone((p) => ({ ...p, [id]: !p[id] }))
            }
          />
        )}

        {activeTab === 'places' && (
          <PlacesView
            favoritePlaces={favoritePlaces}
            onToggleFavoritePlace={(id) =>
              setFavoritePlaces((p) => ({ ...p, [id]: !p[id] }))
            }
          />
        )}

        {activeTab === 'budget' && (
          <BudgetView
            totalTripKm={totalTripKm}
            activeScenarioName={activeScenario.name}
            totalSkiDays={activeScenario.totalSkiDays}
            passUsage={passUsage}
            onNavigateTab={handleNavigateTab}
          />
        )}
      </main>

      {/* OFFLINE PACK & GPS EXPORT MODAL */}
      {showOfflineModal && (
        <div
          className="fixed inset-0 z-[1200] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowOfflineModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#0F233A] flex items-center gap-2">
                  <Download className="w-5 h-5 text-sky-600" />
                  📥 Hors-Ligne &amp; Export GPS ({activeScenario.name})
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Indispensable en canyon (Gallatin, Yellowstone, Little Cottonwood) où le réseau 4G coupe.
                </p>
              </div>
              <button
                onClick={() => setShowOfflineModal(false)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. PACK PWA HORS-LIGNE */}
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-extrabold text-[#0F233A]">
                  1. Mettre l’App complète en cache Hors-Ligne (PWA)
                </div>
                {offlineCachedAt && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                    ✅ En cache
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Télécharge dans ce téléphone les 8 plans de pistes HD, les photos des 30 spots RV/vidanges et tout le roadbook pour ouvrir ce site même en mode Avion.
              </p>
              {offlineProgress && (
                <div className="space-y-1">
                  <div className="h-2 rounded-full bg-white overflow-hidden border border-sky-200">
                    <div
                      className="h-full bg-sky-600 transition-all"
                      style={{
                        width: `${Math.round((offlineProgress.done / Math.max(1, offlineProgress.total)) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="text-[11px] font-mono-tech text-sky-900 font-bold">
                    Mise en cache : {offlineProgress.done} / {offlineProgress.total} fichiers…
                  </div>
                </div>
              )}
              {offlineStatusMsg && (
                <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
                  {offlineStatusMsg}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleDownloadOfflinePack}
                  disabled={Boolean(offlineProgress)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#0F233A] hover:bg-[#19385b] text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  {offlineProgress ? 'Téléchargement...' : 'Télécharger le Pack Hors-Ligne'}
                </button>
                <button
                  onClick={() => downloadStandaloneOfflineRoadbook(activeScenario, useAlpineSafeDetour)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#0F233A] border border-slate-300 text-xs font-bold cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-sky-600" />
                  Roadbook .HTML
                </button>
              </div>
            </div>

            {/* 2. EXPORT MAPS.ME & GOOGLE MAPS */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              <div className="text-sm font-extrabold text-[#0F233A]">
                2. Exporter tous les points sur Google Maps &amp; Maps.me
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Exporte les 8 stations, 30 spots RV (gratuit/payant + tél +1), 73 adresses et le tracé « {activeScenario.name} » :
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={() => exportScenarioToKml(activeScenario, useAlpineSafeDetour)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
                >
                  <MapIcon className="w-4 h-4" />
                  Télécharger .KML (Google My Maps &amp; Maps.me)
                </button>
                <button
                  onClick={() => exportScenarioToGpx(activeScenario, useAlpineSafeDetour)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  Télécharger .GPX (Maps.me / Organic Maps)
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href={gMapsParts.outboundUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-white border border-slate-300 text-[#0F233A] hover:bg-slate-100 text-xs font-bold"
                >
                  📍 Google Maps Aller
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={gMapsParts.returnUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-white border border-slate-300 text-[#0F233A] hover:bg-slate-100 text-xs font-bold"
                >
                  📍 Google Maps Retour
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="text-[11px] text-slate-600 bg-white border border-slate-200 rounded-xl p-2.5 space-y-1">
                <div><strong>Google Maps :</strong> ouvrez <em>mymaps.google.com → Créer une carte → Importer le .KML</em> (accessible ensuite dans l’appli mobile Google Maps → Enregistré → Cartes).</div>
                <div><strong>Maps.me / Organic Maps :</strong> ouvrez simplement le fichier <strong>.KML</strong> ou <strong>.GPX</strong> téléchargé avec l’appli (après avoir téléchargé les régions Alberta, Montana, Wyoming, Idaho &amp; Utah en Wi-Fi).</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ODOMETER & KM MARGIN MODAL */}
      {showOdoModal && (
        <div
          className="fixed inset-0 z-[1200] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowOdoModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#0F233A] flex items-center gap-2">
                  <Gauge className="w-5 h-5 text-sky-600" />
                  Compteur Km Réel · CanaDream MH-A
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Forfait inclus : <strong>3 900 km</strong> (surplus ~$0.43 CAD/km TTC au retour Calgary).
                </p>
              </div>
              <button
                onClick={() => setShowOdoModal(false)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-600">Itinéraire actif ({activeScenario.name}) :</span>
                <strong className="font-mono-tech text-[#0F233A]">{totalTripKm.toLocaleString('fr-FR')} km</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Marge théorique vs 3 900 km :</span>
                <strong className={kmOver ? 'text-rose-700' : 'text-emerald-700'}>
                  {kmOver
                    ? `+${(totalTripKm - RENTAL_INFO.includedKm.totalKm).toLocaleString('fr-FR')} km en sus`
                    : `${(RENTAL_INFO.includedKm.totalKm - totalTripKm).toLocaleString('fr-FR')} km de marge`}
                </strong>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-slate-700 block">Odomètre départ Calgary</span>
                <input
                  type="number"
                  min={0}
                  value={odoStart}
                  onChange={(e) => setOdoStart(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono-tech font-bold"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-700 block">Odomètre actuel</span>
                <input
                  type="number"
                  min={0}
                  value={odoCurrent}
                  onChange={(e) => setOdoCurrent(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono-tech font-bold"
                />
              </label>
            </div>

            <div
              className={`rounded-2xl border p-3.5 text-xs space-y-1 ${
                odoRemainingKm < 0 || odoLowMargin
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <div className="flex justify-between font-bold">
                <span>Km réellement parcourus :</span>
                <span className="font-mono-tech">{odoDrivenKm.toLocaleString('fr-FR')} km</span>
              </div>
              <div className="flex justify-between font-extrabold">
                <span>Reste disponible dans le forfait :</span>
                <span className="font-mono-tech">
                  {odoRemainingKm >= 0
                    ? `${odoRemainingKm.toLocaleString('fr-FR')} km`
                    : `-${Math.abs(odoRemainingKm).toLocaleString('fr-FR')} km (surplus)`}
                </span>
              </div>
              {odoLowMargin && (
                <p className="text-[11px] font-semibold pt-1">
                  🚨 Alerte marge &lt; 300 km : surveillez les détours avant de rentrer sur Calgary !
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setShowOdoModal(false);
                  handleNavigateTab('itinerary');
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F233A] hover:bg-[#19385b] text-white text-xs font-bold cursor-pointer"
              >
                Voir le détail Itinéraire
              </button>
              <button
                onClick={() => {
                  setOdoCurrent(odoStart);
                }}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                RAZ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE / TABLET BOTTOM NAVIGATION BAR */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-[950] bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe shadow-[0_-4px_20px_rgba(15,35,58,0.08)]"
        aria-label="Navigation mobile"
      >
        <div className="grid grid-cols-6">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigateTab(item.id)}
                className={`flex flex-col items-center justify-center py-2 px-1 min-h-[54px] text-[10px] font-bold transition cursor-pointer ${
                  active ? 'text-sky-600 bg-sky-50/70' : 'text-slate-500'
                }`}
              >
                <Icon className={`w-5 h-5 mb-0.5 ${active ? 'text-sky-600' : 'text-slate-500'}`} />
                <span className="truncate max-w-full">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
