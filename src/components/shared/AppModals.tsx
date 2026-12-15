import { useMemo, useState } from 'react';
import { Compass, Download, ExternalLink, FileText, Gauge, Map as MapIcon, X } from 'lucide-react';
import { RENTAL_INFO } from '../../data/rentalInfo';
import type { ItineraryScenario } from '../../types';
import { exportScenarioToGpx, exportScenarioToKml, getGoogleMapsRouteParts } from '../../utils/mapExport';
import { cacheOfflinePack, downloadStandaloneOfflineRoadbook } from '../../utils/offlineExport';

interface OfflineModalProps {
  activeScenario: ItineraryScenario;
  useAlpineSafeDetour: boolean;
  offlineCachedAt: string | null;
  onCached: (iso: string) => void;
  onClose: () => void;
}

export function OfflineModal({
  activeScenario,
  useAlpineSafeDetour,
  offlineCachedAt,
  onCached,
  onClose,
}: OfflineModalProps) {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const gMapsParts = useMemo(() => getGoogleMapsRouteParts(activeScenario), [activeScenario]);

  const handleDownloadPack = async () => {
    setStatusMsg('');
    setProgress({ done: 0, total: 1 });
    const res = await cacheOfflinePack((done, total) => setProgress({ done, total }));
    setProgress(null);
    if (res.cached > 0) {
      onCached(new Date().toISOString());
      setStatusMsg(
        `✅ ${res.cached}/${res.total} fichiers enregistrés dans l’appareil (8 plans HD, fiches stations, spots RV & images).`
      );
    } else {
      setStatusMsg('⚠️ Cache navigateur indisponible — utilisez le Roadbook HTML ci-dessous.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1200] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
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
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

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
          {progress && (
            <div className="space-y-1">
              <div className="h-2 rounded-full bg-white overflow-hidden border border-sky-200">
                <div
                  className="h-full bg-sky-600 transition-all"
                  style={{ width: `${Math.round((progress.done / Math.max(1, progress.total)) * 100)}%` }}
                />
              </div>
              <div className="text-[11px] font-mono-tech text-sky-900 font-bold">
                Mise en cache : {progress.done} / {progress.total} fichiers…
              </div>
            </div>
          )}
          {statusMsg && (
            <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
              {statusMsg}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleDownloadPack}
              disabled={Boolean(progress)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#0F233A] hover:bg-[#19385b] text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {progress ? 'Téléchargement...' : 'Télécharger le Pack Hors-Ligne'}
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
  );
}

interface OdoModalProps {
  activeScenarioName: string;
  totalTripKm: number;
  kmOver: boolean;
  odoStart: number;
  odoCurrent: number;
  onChangeStart: (v: number) => void;
  onChangeCurrent: (v: number) => void;
  onGoItinerary: () => void;
  onClose: () => void;
}

export function OdoModal({
  activeScenarioName,
  totalTripKm,
  kmOver,
  odoStart,
  odoCurrent,
  onChangeStart,
  onChangeCurrent,
  onGoItinerary,
  onClose,
}: OdoModalProps) {
  const included = RENTAL_INFO.includedKm.totalKm;
  const driven = Math.max(0, odoCurrent - odoStart);
  const remaining = included - driven;
  const lowMargin = remaining < 300;

  return (
    <div
      className="fixed inset-0 z-[1200] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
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
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-slate-600">Itinéraire actif ({activeScenarioName}) :</span>
            <strong className="font-mono-tech text-[#0F233A]">{totalTripKm.toLocaleString('fr-FR')} km</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Marge théorique vs 3 900 km :</span>
            <strong className={kmOver ? 'text-rose-700' : 'text-emerald-700'}>
              {kmOver
                ? `+${(totalTripKm - included).toLocaleString('fr-FR')} km en sus`
                : `${(included - totalTripKm).toLocaleString('fr-FR')} km de marge`}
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
              onChange={(e) => onChangeStart(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono-tech font-bold"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-slate-700 block">Odomètre actuel</span>
            <input
              type="number"
              min={0}
              value={odoCurrent}
              onChange={(e) => onChangeCurrent(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-mono-tech font-bold"
            />
          </label>
        </div>

        <div
          className={`rounded-2xl border p-3.5 text-xs space-y-1 ${
            remaining < 0 || lowMargin
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <div className="flex justify-between font-bold">
            <span>Km réellement parcourus :</span>
            <span className="font-mono-tech">{driven.toLocaleString('fr-FR')} km</span>
          </div>
          <div className="flex justify-between font-extrabold">
            <span>Reste disponible dans le forfait :</span>
            <span className="font-mono-tech">
              {remaining >= 0
                ? `${remaining.toLocaleString('fr-FR')} km`
                : `-${Math.abs(remaining).toLocaleString('fr-FR')} km (surplus)`}
            </span>
          </div>
          {lowMargin && (
            <p className="text-[11px] font-semibold pt-1">
              🚨 Alerte marge &lt; 300 km : surveillez les détours avant de rentrer sur Calgary !
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onGoItinerary}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F233A] hover:bg-[#19385b] text-white text-xs font-bold cursor-pointer"
          >
            Voir le détail Itinéraire
          </button>
          <button
            onClick={() => onChangeCurrent(odoStart)}
            className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
          >
            RAZ
          </button>
        </div>
      </div>
    </div>
  );
}
