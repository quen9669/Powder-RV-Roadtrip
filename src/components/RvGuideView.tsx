import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  Droplets,
  Flame,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
  Square,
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

export function RvGuideView({ checklistDone, onToggleChecklist }: RvGuideViewProps) {
  const [zoneFilter, setZoneFilter] = useState<'all' | RegionZone>('all');
  const [catFilter, setCatFilter] = useState<'all' | RvSpotCategory>('all');
  const [onlyFree, setOnlyFree] = useState(false);
  const [query, setQuery] = useState('');

  const filteredSpots = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RV_SPOTS.filter((spot) => {
      if (zoneFilter !== 'all' && spot.zone !== zoneFilter) return false;
      if (catFilter !== 'all' && spot.category !== catFilter) return false;
      if (onlyFree && !spot.isFree) return false;
      if (
        q &&
        !`${spot.name} ${spot.address} ${spot.summary} ${spot.ioverlanderNotes} ${spot.includedAmenities.join(' ')}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [zoneFilter, catFilter, onlyFree, query]);

  const checklistCategories = [
    'Avant le départ',
    'Prise en main Calgary',
    'Routine Hiver MH-A',
    'Retour Calgary',
  ] as const;

  const doneCount = CHECKLIST_ITEMS.filter((i) => checklistDone[i.id]).length;
  const progressPct = Math.round((doneCount / CHECKLIST_ITEMS.length) * 100);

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

      {/* MANUEL SURVIE HIVER MH-A */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-[#0F233A] mb-4 flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          ❄️ Manuel Survie Hiver · CanaDream MH-A (-30°C &amp; Frontière US)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {RENTAL_INFO.winterRules.map((rule) => (
            <div
              key={rule.id}
              className={`rounded-2xl border p-4 ${
                rule.severity === 'critical'
                  ? 'bg-rose-50/70 border-rose-200'
                  : rule.severity === 'warning'
                    ? 'bg-amber-50/70 border-amber-200'
                    : 'bg-sky-50/70 border-sky-200'
              }`}
            >
              <div className="flex items-start gap-2 font-bold text-sm text-[#0F233A] mb-1.5">
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    rule.severity === 'critical'
                      ? 'text-rose-600'
                      : rule.severity === 'warning'
                        ? 'text-amber-600'
                        : 'text-sky-600'
                  }`}
                />
                <span>{rule.title}</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{rule.summary}</p>
            </div>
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

      {/* CHECKLIST INTERACTIVE */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F233A]">✅ Check-list Expédition Camping-Car Hiver</h2>
            <p className="text-xs text-slate-600">Sauvegardée automatiquement dans votre navigateur.</p>
          </div>
          <div className="text-xs font-mono-tech font-bold text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-xl">
            {doneCount} / {CHECKLIST_ITEMS.length} cochés ({progressPct}%)
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden mb-5">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {checklistCategories.map((cat) => (
            <div key={cat} className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-[#0F233A]">{cat}</h3>
              <div className="space-y-2">
                {CHECKLIST_ITEMS.filter((i) => i.category === cat).map((item) => {
                  const checked = Boolean(checklistDone[item.id]);
                  return (
                    <button
                      key={item.id}
                      onClick={() => onToggleChecklist(item.id)}
                      className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border text-xs transition cursor-pointer ${
                        checked
                          ? 'bg-emerald-50/70 border-emerald-200 text-slate-500 line-through'
                          : item.critical
                            ? 'bg-white border-amber-300 text-[#0F233A] font-medium'
                            : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span>{item.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
