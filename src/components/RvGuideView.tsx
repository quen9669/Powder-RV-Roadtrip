import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Flame,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import { CHECKLIST_ITEMS, RENTAL_INFO } from '../data/rentalInfo';
import { RV_SPOTS } from '../data/rvSpots';
import type { RegionZone, RvSpotCategory } from '../types';
import { assetUrl } from '../utils/assetUrl';
import { RV_CATEGORY_META, WINTER_STATUS_META, ZONE_LABELS } from '../utils/labels';

interface RvGuideViewProps {
  checklistDone: Record<string, boolean>;
  onToggleChecklist: (id: string) => void;
}

const THERMOMETER_TIERS = [
  {
    temp: '0°C → -5°C',
    level: 'Vigilance standard',
    color: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    badge: 'bg-emerald-600 text-white',
    rule: 'Arctic Pac sur ON permanent + chauffage cellule 18°C la nuit.',
  },
  {
    temp: '-5°C → -15°C',
    level: 'Alerte Gel Tuyaux',
    color: 'bg-amber-50 border-amber-200 text-amber-950',
    badge: 'bg-amber-500 text-slate-950',
    rule: 'Ne JAMAIS couper le chauffage même pendant le ski + remplir propane avant 1/4.',
  },
  {
    temp: '-15°C → -25°C',
    level: 'Alerte Rouge Cellule',
    color: 'bg-orange-50 border-orange-300 text-orange-950',
    badge: 'bg-orange-600 text-white',
    rule: 'Ouvrir les placards sous évier la nuit + garder essence > 1/2 plein pour générateur.',
  },
  {
    temp: '< -25°C / Neige',
    level: 'Survie & Cols Fermés',
    color: 'bg-rose-50 border-rose-300 text-rose-950',
    badge: 'bg-rose-600 text-white',
    rule: 'Antigel rose dans les siphons + chaînes montées + éviter Teton Pass (contourner Alpine).',
  },
];

const CHECKLIST_PHASES = [
  { id: 'Avant le départ', step: '1', short: 'Avant le départ', emoji: '📋' },
  { id: 'Prise en main Calgary', step: '2', short: 'À Calgary (Dépôt)', emoji: '🚐' },
  { id: 'Routine Hiver MH-A', step: '3', short: 'Chaque jour (-20°C)', emoji: '❄️' },
  { id: 'Retour Calgary', step: '4', short: 'Retour (1er Mars)', emoji: '🏁' },
] as const;

export function RvGuideView({ checklistDone, onToggleChecklist }: RvGuideViewProps) {
  const [zoneFilter, setZoneFilter] = useState<'all' | RegionZone>('all');
  const [catFilter, setCatFilter] = useState<'all' | RvSpotCategory>('all');
  const [onlyFree, setOnlyFree] = useState(false);
  const [query, setQuery] = useState('');

  const [activePhase, setActivePhase] = useState<string>('Avant le départ');
  const [checklistFilter, setChecklistFilter] = useState<'all' | 'todo' | 'critical'>('all');
  const [showAllPhases, setShowAllPhases] = useState(false);

  const filteredSpots = useMemo(() => {
    return RV_SPOTS.filter((s) => {
      if (zoneFilter !== 'all' && s.zone !== zoneFilter) return false;
      if (catFilter !== 'all' && s.category !== catFilter) return false;
      if (onlyFree && !s.isFree) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.summary.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.ioverlanderNotes.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [zoneFilter, catFilter, onlyFree, query]);

  const doneCount = CHECKLIST_ITEMS.filter((i) => checklistDone[i.id]).length;
  const progressPct = Math.round((doneCount / CHECKLIST_ITEMS.length) * 100);

  const displayedChecklistItems = useMemo(() => {
    return CHECKLIST_ITEMS.filter((item) => {
      if (!showAllPhases && item.category !== activePhase) return false;
      if (checklistFilter === 'todo' && checklistDone[item.id]) return false;
      if (checklistFilter === 'critical' && !item.critical) return false;
      return true;
    });
  }, [activePhase, showAllPhases, checklistFilter, checklistDone]);

  return (
    <div className="space-y-6">
      {/* FICHE CONTRAT CANADREAM EXACT WITH HERO PHOTO */}
      <section className="rounded-[2rem] bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="relative bg-[#0F233A] text-white p-5 sm:p-7">
          <img
            src={assetUrl('/images/real-canadream-calgary.jpg')}
            alt="CanaDream MH-A Maxi Motorhome en hiver"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B192C]/95 via-[#0F233A]/80 to-[#0F233A]/55" />

          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-sky-100 text-xs font-bold mb-2">
                🚐 Devis CanaDream #{RENTAL_INFO.quoteRef} · Expire le {RENTAL_INFO.quoteExpiration}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
                <Truck className="w-6 h-6 text-sky-400" />
                {RENTAL_INFO.vehicleModel}
              </h2>
              <p className="text-xs sm:text-sm text-sky-100/90 mt-1">{RENTAL_INFO.vehicleDimensions}</p>
            </div>
            <div className="rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 px-5 py-3.5 text-right">
              <div className="text-[11px] text-sky-200">Total TTC (CAD)</div>
              <div className="font-display text-2xl sm:text-3xl font-extrabold font-mono-tech">
                ${RENTAL_INFO.pricing.totalCad.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-emerald-300 font-semibold">
                Économies : ${RENTAL_INFO.pricing.savingsCad.toLocaleString('en-US')} CAD
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
            <div className="font-bold text-[#0F233A]">📍 Prise en charge &amp; Retour</div>
            <div>
              <strong>Départ :</strong> {RENTAL_INFO.pickup.dateLabel} ({RENTAL_INFO.pickup.timeWindow})
            </div>
            <div>
              <strong>Retour :</strong> {RENTAL_INFO.dropoff.dateLabel} ({RENTAL_INFO.dropoff.timeWindow})
            </div>
            <div className="text-xs text-slate-600 pt-1">{RENTAL_INFO.pickup.address}</div>
            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={RENTAL_INFO.pickup.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold"
              >
                <MapPin className="w-3.5 h-3.5" />
                Dépôt Maps
              </a>
              <a
                href={`tel:${RENTAL_INFO.phoneLocal.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                <Phone className="w-3.5 h-3.5" />
                {RENTAL_INFO.phoneLocal}
              </a>
              <a
                href={`tel:${RENTAL_INFO.phoneTollFree.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-700 text-white text-xs font-bold"
              >
                <Phone className="w-3.5 h-3.5" />
                {RENTAL_INFO.phoneTollFree}
              </a>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
            <div className="font-bold text-[#0F233A]">✅ Inclus dans votre devis</div>
            <ul className="space-y-1 text-xs text-slate-700">
              <li>• <strong>3 900 km inclus</strong> (1 000 base + 500 hiver offerts + 2 400 packs)</li>
              <li>• <strong>Réduction Responsabilité Zéro</strong> incluse ($450)</li>
              <li>• <strong>Usage Générateur gratuit</strong> en hiver</li>
              <li>• <strong>5 Trousses Literie + Trousse Cuisine</strong> offertes</li>
              <li>• <strong>Frais Conduite aux États-Unis</strong> ($100) payés</li>
            </ul>
          </div>

          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-2">
            <div className="font-bold text-rose-900 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              ⚠️ Points de vigilance contrat
            </div>
            <p className="text-xs text-rose-950 leading-relaxed">
              <strong>1 seul conducteur autorisé</strong> ({RENTAL_INFO.renterName}) sur le devis actuel : faites
              ajouter un 2e conducteur au comptoir pour partager les 3 500 km hivernaux.
            </p>
            <p className="text-xs text-rose-950 leading-relaxed">
              Dépôt de garantie : <strong>CAD $500.00</strong> (ou $0 VIP si validé au contrat). Acompte dû : $500.00.
            </p>
          </div>
        </div>
      </section>

      {/* MANUEL VISUEL DE SURVIE HIVER MH-A */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F233A] flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              ❄️ Manuel Visuel de Survie Hiver · CanaDream MH-A
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              À quoi correspond chaque système du camping-car et à partir de quand déclencher l’alerte.
            </p>
          </div>
        </div>

        {/* THERMOMETRE D'ALERTE 4 PALIERS */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4 space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0F233A] flex items-center gap-1.5">
            <ThermometerSnowflake className="w-4 h-4 text-sky-600" />
            🌡️ À partir de quand faire vraiment attention ? (Thermomètre d’Alerte)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {THERMOMETER_TIERS.map((tier) => (
              <div key={tier.temp} className={`rounded-2xl border p-3 space-y-1.5 ${tier.color}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${tier.badge}`}>
                    {tier.temp}
                  </span>
                  <span className="text-[11px] font-extrabold">{tier.level}</span>
                </div>
                <p className="text-[11px] leading-snug font-medium">{tier.rule}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 6 PHOTO-CARDS VISUELLES */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {RENTAL_INFO.winterRules.map((rule) => (
            <article
              key={rule.id}
              className={`rounded-3xl border overflow-hidden flex flex-col justify-between transition ${
                rule.severity === 'critical'
                  ? 'border-rose-200 bg-rose-50/35'
                  : rule.severity === 'warning'
                    ? 'border-amber-200 bg-amber-50/35'
                    : 'border-sky-200 bg-sky-50/35'
              }`}
            >
              <div>
                <div className="relative h-36 bg-slate-900 overflow-hidden">
                  <img
                    src={assetUrl(rule.image)}
                    alt={rule.title}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold shadow-xs ${
                        rule.severity === 'critical'
                          ? 'bg-rose-600 text-white'
                          : rule.severity === 'warning'
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-sky-600 text-white'
                      }`}
                    >
                      {rule.severity === 'critical'
                        ? '🚨 ALERTE CRITIQUE'
                        : rule.severity === 'warning'
                          ? '⚠️ VIGILANCE'
                          : 'ℹ️ RÈGLE DOUANE'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-mono-tech font-bold">
                      {rule.tempBadge}
                    </span>
                  </div>
                  <h3 className="absolute bottom-2.5 left-3.5 right-3.5 text-sm sm:text-base font-extrabold text-white leading-tight">
                    {rule.title}
                  </h3>
                </div>

                <div className="p-4 space-y-2.5 text-xs">
                  <div className="rounded-xl bg-white border border-slate-200/80 p-2.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-0.5">
                      🔍 À quoi ça correspond
                    </div>
                    <p className="text-slate-700 leading-snug">{rule.whatIsIt}</p>
                  </div>

                  <div
                    className={`rounded-xl border p-2.5 ${
                      rule.severity === 'critical'
                        ? 'bg-rose-100/70 border-rose-200 text-rose-950'
                        : rule.severity === 'warning'
                          ? 'bg-amber-100/70 border-amber-200 text-amber-950'
                          : 'bg-sky-100/70 border-sky-200 text-sky-950'
                    }`}
                  >
                    <div className="text-[10px] font-extrabold uppercase tracking-wider mb-0.5 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      ⚠️ À partir de quand alerte
                    </div>
                    <p className="font-semibold leading-snug">{rule.alertThreshold}</p>
                  </div>

                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-emerald-950">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 mb-0.5">
                      ✅ Le bon réflexe
                    </div>
                    <p className="font-medium leading-snug">{rule.actionReflex}</p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ANNUAIRE IOVERLANDER SPOTS, VIDANGES & PROPANE WITH PHOTOS */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0F233A] flex items-center gap-2">
            <Droplets className="w-5 h-5 text-sky-600" />
            💧 Annuaire iOverlander Hiver · Spots Nuit, Vidanges &amp; Propane
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            En février, 90 % des bornes publiques gèlent et ferment. Appelez directement via les boutons +1 avant de
            faire un détour vidange.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chercher vidange, propane, Targhee, Draper, Fireside..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>
          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value as 'all' | RegionZone)}
            aria-label="Filtrer par région"
            className="px-3.5 py-2 text-xs sm:text-sm rounded-2xl bg-slate-50 border border-slate-200 font-semibold text-[#0F233A]"
          >
            <option value="all">Toutes les régions</option>
            {(Object.keys(ZONE_LABELS) as RegionZone[]).map((z) => (
              <option key={z} value={z}>
                {ZONE_LABELS[z]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setOnlyFree(!onlyFree)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border whitespace-nowrap cursor-pointer transition ${
              onlyFree
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            ✅ Uniquement GRATUITS ($0)
          </button>
          <button
            onClick={() => setCatFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap cursor-pointer ${
              catFilter === 'all'
                ? 'bg-[#0F233A] text-white border-[#0F233A]'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            ✨ Tout ({RV_SPOTS.length})
          </button>
          {(Object.keys(RV_CATEGORY_META) as RvSpotCategory[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setCatFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap cursor-pointer ${
                catFilter === cat
                  ? 'bg-[#0F233A] text-white border-[#0F233A]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {RV_CATEGORY_META[cat].emoji} {RV_CATEGORY_META[cat].label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSpots.map((spot) => (
            <div
              key={spot.id}
              className={`rounded-3xl border overflow-hidden flex flex-col justify-between ${
                spot.category === 'warning_no_camp'
                  ? 'bg-rose-50/60 border-rose-200'
                  : 'bg-white border-slate-200/80 shadow-xs'
              }`}
            >
              <div>
                <div className="relative h-40 bg-slate-200">
                  <img src={assetUrl(spot.image)} alt={spot.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          RV_CATEGORY_META[spot.category].colorClass
                        }`}
                      >
                        {RV_CATEGORY_META[spot.category].emoji} {RV_CATEGORY_META[spot.category].label}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          WINTER_STATUS_META[spot.winterStatus].badgeClass
                        }`}
                      >
                        {WINTER_STATUS_META[spot.winterStatus].label}
                      </span>
                    </div>
                    {spot.pricingType !== 'warning' ? (
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs ${
                          spot.isFree ? 'bg-emerald-600 text-white' : 'bg-slate-900/90 text-white'
                        }`}
                      >
                        {spot.isFree ? '✅ GRATUIT ($0)' : '💳 PAYANT'}
                      </span>
                    ) : spot.isRecommended ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                        ★ Validé Hiver
                      </span>
                    ) : null}
                  </div>
                  <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                    <h3 className="text-base font-extrabold leading-tight">{spot.name}</h3>
                    <div className="text-[11px] text-sky-200 truncate">{spot.address}</div>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                    <span className="text-[11px] font-extrabold text-[#0F233A]">{spot.priceEstimate}</span>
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
                  {(spot.quietHours || spot.maxNights || spot.requiresOwnChains) && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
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
                  <p className="text-xs text-slate-700 leading-relaxed">{spot.summary}</p>
                  <div className="mt-2.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-2.5 space-y-1">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-900">
                      Ce qui est inclus / exclu :
                    </div>
                    {spot.includedAmenities.map((inc, idx) => (
                      <div key={idx} className="text-[11px] text-slate-700 leading-snug">
                        {inc}
                      </div>
                    ))}
                  </div>
                  <div className="text-[11px] text-slate-700 bg-slate-50 border border-slate-200/80 rounded-2xl p-2.5 mt-2.5">
                    <strong>Retour terrain iOverlander :</strong> {spot.ioverlanderNotes}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {spot.services.map((srv) => (
                      <span
                        key={srv}
                        className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] text-slate-700"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-[#0F233A]">{spot.priceEstimate}</span>
                <div className="flex items-center gap-2">
                  {spot.phone && (
                    <a
                      href={`tel:${spot.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {spot.phone}
                    </a>
                  )}
                  <a
                    href={spot.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Maps
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CHECKLIST INTUITIVE EN 4 ÉTAPES */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F233A]">
              ✅ Check-list Expédition Étape par Étape
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Choisissez un moment du voyage pour voir exactement quoi faire, quand et pourquoi (sauvegardé localement).
            </p>
          </div>
          <div className="text-xs font-mono-tech font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl">
            {doneCount} / {CHECKLIST_ITEMS.length} faits ({progressPct}%)
          </div>
        </div>

        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* 4 CHRONOLOGICAL PHASE STEPPER CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {CHECKLIST_PHASES.map((ph) => {
            const items = CHECKLIST_ITEMS.filter((i) => i.category === ph.id);
            const phDone = items.filter((i) => checklistDone[i.id]).length;
            const isSelected = !showAllPhases && activePhase === ph.id;
            const isComplete = phDone === items.length;
            return (
              <button
                key={ph.id}
                onClick={() => {
                  setActivePhase(ph.id);
                  setShowAllPhases(false);
                }}
                className={`text-left rounded-2xl border p-3 transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F233A] text-white border-[#0F233A] shadow-md'
                    : isComplete
                      ? 'bg-emerald-50/80 text-emerald-950 border-emerald-200 hover:border-emerald-400'
                      : 'bg-slate-50 text-[#0F233A] border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 mb-1">
                  <span className="text-base">
                    {ph.step}️⃣ {ph.emoji}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono-tech font-bold ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : isComplete
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    {phDone}/{items.length}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-extrabold truncate">{ph.short}</div>
              </button>
            );
          })}
        </div>

        {/* QUICK FILTERS */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'Tout' },
              { id: 'todo', label: '⬜ À faire' },
              { id: 'critical', label: '🚨 Critiques uniquement' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setChecklistFilter(f.id as typeof checklistFilter)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  checklistFilter === f.id
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowAllPhases((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
              showAllPhases
                ? 'bg-[#0F233A] text-white border-[#0F233A]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {showAllPhases ? 'Vue étape par étape' : `Tout afficher (${CHECKLIST_ITEMS.length})`}
          </button>
        </div>

        {/* ACTIONABLE CHECKLIST CARDS */}
        {displayedChecklistItems.length === 0 ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center text-xs sm:text-sm text-emerald-900 font-semibold">
            🎉 Rien en attente dans cette étape avec le filtre actuel !
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {displayedChecklistItems.map((item) => {
              const checked = Boolean(checklistDone[item.id]);
              return (
                <button
                  key={item.id}
                  onClick={() => onToggleChecklist(item.id)}
                  className={`text-left flex items-start gap-3 p-3.5 sm:p-4 rounded-2xl border transition cursor-pointer ${
                    checked
                      ? 'bg-emerald-50/60 border-emerald-200 opacity-75'
                      : item.critical
                        ? 'bg-white border-rose-200 hover:border-rose-400 shadow-2xs'
                        : 'bg-white border-slate-200 hover:border-sky-300 shadow-2xs'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center shrink-0 mt-0.5 transition ${
                      checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : item.critical
                          ? 'border-rose-400 bg-rose-50 text-rose-600'
                          : 'border-slate-300 bg-slate-50 text-slate-500'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <span className="text-sm">{item.emoji ?? '⬜'}</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.critical && !checked && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold">
                          🚨 CRITIQUE
                        </span>
                      )}
                      {item.when && (
                        <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-[10px] font-bold">
                          ⏱️ {item.when}
                        </span>
                      )}
                      {showAllPhases && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                          {item.category}
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-xs sm:text-sm font-extrabold leading-snug ${
                        checked ? 'line-through text-slate-500' : 'text-[#0F233A]'
                      }`}
                    >
                      {item.title ?? item.text}
                    </div>
                    {item.why && (
                      <p className="text-[11px] text-slate-600 leading-snug">{item.why}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
