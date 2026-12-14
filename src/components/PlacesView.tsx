import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Star,
  Utensils,
} from 'lucide-react';
import { PLACES } from '../data/places';
import { RV_SPOTS } from '../data/rvSpots';
import type { PlaceCategory, RegionZone } from '../types';
import { assetUrl } from '../utils/assetUrl';
import { PLACE_CATEGORY_META, RV_CATEGORY_META, WINTER_STATUS_META, ZONE_LABELS } from '../utils/labels';

interface PlacesViewProps {
  favoritePlaces: Record<string, boolean>;
  onToggleFavoritePlace: (placeId: string) => void;
}

export function PlacesView({ favoritePlaces, onToggleFavoritePlace }: PlacesViewProps) {
  const [zone, setZone] = useState<'all' | RegionZone>('all');
  const [category, setCategory] = useState<'all' | 'camping_rv' | PlaceCategory>('all');
  const [onlyFreeCamping, setOnlyFreeCamping] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [query, setQuery] = useState('');

  const filteredCampingSpots = useMemo(() => {
    if (category !== 'all' && category !== 'camping_rv') return [];
    if (onlySaved) return [];
    const q = query.trim().toLowerCase();
    return RV_SPOTS.filter((s) => {
      if (zone !== 'all' && s.zone !== zone) return false;
      if (onlyFreeCamping && !s.isFree) return false;
      if (category === 'all' && !onlyFreeCamping) return false;
      if (
        q &&
        !`${s.name} ${s.address} ${s.summary} ${s.ioverlanderNotes} ${s.includedAmenities.join(' ')}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [zone, category, onlyFreeCamping, onlySaved, query]);

  const filteredPlaces = useMemo(() => {
    if (category === 'camping_rv' || onlyFreeCamping) return [];
    const q = query.trim().toLowerCase();
    return PLACES.filter((p) => {
      if (zone !== 'all' && p.zone !== zone) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (onlySaved && !favoritePlaces[p.id]) return false;
      if (
        q &&
        !`${p.name} ${p.city} ${p.specialty} ${p.description} ${p.redditVerdict} ${p.wildlife?.join(' ') ?? ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [zone, category, onlyFreeCamping, onlySaved, favoritePlaces, query]);

  const savedCount = Object.values(favoritePlaces).filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* HEADER & FILTERS */}
      <section className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#0F233A] flex items-center gap-2">
              <Utensils className="w-5 h-5 text-sky-600" />
              🏞️ Parcs &amp; Faune, 🛒 Supermarchés, 🍺 IPA, 🍔 Restos &amp; ♨️ Hot Springs
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Toutes les adresses locales vérifiées sur Reddit, iOverlander &amp; NPS avec vraies photos, faune d’hiver,
              numéros +1 et liens Google Maps directs.
            </p>
          </div>
          <button
            onClick={() => setOnlySaved(!onlySaved)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition cursor-pointer ${
              onlySaved
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${onlySaved ? 'fill-white' : 'fill-amber-400 text-amber-500'}`} />
            Mes Favoris ({savedCount})
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Chercher IPA, Garlic Burger, BBQ ribs, hot springs, Yellowstone..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value as 'all' | RegionZone)}
            aria-label="Filtrer par destination"
            className="px-3.5 py-2 text-xs sm:text-sm rounded-2xl bg-slate-50 border border-slate-200 font-semibold text-[#0F233A]"
          >
            <option value="all">Toutes les zones ({PLACES.length})</option>
            {(Object.keys(ZONE_LABELS) as RegionZone[]).map((z) => (
              <option key={z} value={z}>
                {ZONE_LABELS[z]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => {
              setCategory('all');
              setOnlyFreeCamping(false);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap cursor-pointer ${
              category === 'all' && !onlyFreeCamping
                ? 'bg-[#0F233A] text-white border-[#0F233A]'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            ✨ Tout afficher ({PLACES.length})
          </button>
          <button
            onClick={() => {
              setCategory('camping_rv');
              setOnlyFreeCamping(false);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border whitespace-nowrap cursor-pointer ${
              category === 'camping_rv' && !onlyFreeCamping
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:border-emerald-300'
            }`}
          >
            🏕️ Campings &amp; Spots Nuit RV ({RV_SPOTS.length})
          </button>
          <button
            onClick={() => {
              setCategory('camping_rv');
              setOnlyFreeCamping(!onlyFreeCamping);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border whitespace-nowrap cursor-pointer ${
              onlyFreeCamping
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-50'
            }`}
          >
            💸 Campings GRATUITS ($0)
          </button>
          {(Object.keys(PLACE_CATEGORY_META) as PlaceCategory[]).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setOnlyFreeCamping(false);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'bg-[#0F233A] text-white border-[#0F233A]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {PLACE_CATEGORY_META[cat].label}
            </button>
          ))}
        </div>
      </section>

      {/* RV CAMPING SPOTS SECTION WHEN ACTIVE */}
      {filteredCampingSpots.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h3 className="text-base font-extrabold text-[#0F233A]">
              🏕️ Spots Camping-Car, Gratuits ($0) &amp; Payants — Avec Services Inclus ({filteredCampingSpots.length})
            </h3>
            <span className="text-xs text-slate-500">
              Vérifié iOverlander &amp; Reddit Février
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredCampingSpots.map((spot) => (
              <article
                key={spot.id}
                className={`rounded-3xl border overflow-hidden flex flex-col justify-between bg-white ${
                  spot.category === 'warning_no_camp'
                    ? 'bg-rose-50/60 border-rose-200'
                    : 'border-slate-200/80 shadow-xs'
                }`}
              >
                <div>
                  <div className="relative aspect-[16/10] bg-slate-200 overflow-hidden">
                    <img src={assetUrl(spot.image)} alt={spot.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          RV_CATEGORY_META[spot.category].colorClass
                        }`}
                      >
                        {RV_CATEGORY_META[spot.category].emoji} {RV_CATEGORY_META[spot.category].label}
                      </span>
                      {spot.pricingType !== 'warning' ? (
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs ${
                            spot.isFree ? 'bg-emerald-600 text-white' : 'bg-slate-900/90 text-white'
                          }`}
                        >
                          {spot.isFree ? '✅ GRATUIT ($0)' : '💳 PAYANT'}
                        </span>
                      ) : (
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            WINTER_STATUS_META[spot.winterStatus].badgeClass
                          }`}
                        >
                          {WINTER_STATUS_META[spot.winterStatus].label}
                        </span>
                      )}
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                      <div className="text-[11px] font-semibold text-sky-200 truncate">{spot.address}</div>
                      <h3 className="text-base font-extrabold leading-tight line-clamp-2">{spot.name}</h3>
                    </div>
                  </div>
                  <div className="p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="text-xs font-extrabold text-[#0F233A]">{spot.priceEstimate}</div>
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
                      <div className="flex flex-wrap gap-1.5">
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
                    <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-2.5 space-y-1">
                      <div className="text-[10px] font-extrabold uppercase text-emerald-900">
                        Ce qui est inclus / exclu :
                      </div>
                      {spot.includedAmenities.map((inc, idx) => (
                        <div key={idx} className="text-[11px] text-slate-700 leading-snug">
                          {inc}
                        </div>
                      ))}
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-2 text-[11px] text-slate-700">
                      <strong>iOverlander :</strong> {spot.ioverlanderNotes}
                    </div>
                  </div>
                </div>
                <div className="px-4 pb-4 flex items-center gap-2">
                  <a
                    href={spot.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Google Maps
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {spot.phone && (
                    <a
                      href={`tel:${spot.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {spot.phone}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* AIRBNB PHOTO-FIRST CARDS GRID */}
      {filteredPlaces.length === 0 && filteredCampingSpots.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          Aucune adresse ne correspond à vos filtres actuels.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredPlaces.map((place) => {
            const isFav = Boolean(favoritePlaces[place.id]);
            const isAvoid = place.category === 'avoid';
            return (
              <article
                key={place.id}
                className={`group rounded-3xl border overflow-hidden flex flex-col justify-between transition ${
                  isAvoid
                    ? 'bg-rose-50/60 border-rose-200'
                    : 'bg-white border-slate-200/80 hover:border-sky-300 shadow-xs hover:shadow-xl'
                }`}
              >
                <div>
                  {/* PHOTO HEADER */}
                  <div className="relative aspect-[16/10] bg-slate-200 overflow-hidden">
                    <img
                      src={assetUrl(place.image)}
                      alt={place.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shadow-xs ${
                          PLACE_CATEGORY_META[place.category].badgeClass
                        }`}
                      >
                        {PLACE_CATEGORY_META[place.category].label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white font-mono-tech text-[11px] font-bold">
                          {place.priceLevel}
                        </span>
                        <button
                          onClick={() => onToggleFavoritePlace(place.id)}
                          title="Ajouter aux favoris"
                          className="p-1.5 rounded-full bg-black/50 backdrop-blur-md hover:bg-black/70 cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              isFav ? 'fill-amber-400 text-amber-400' : 'text-white'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                      <div className="text-[11px] font-semibold text-sky-200 truncate">
                        {place.city}
                      </div>
                      <h3 className="text-base font-extrabold leading-tight flex items-center gap-1.5">
                        {place.mustDo && <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />}
                        <span className="truncate">{place.name}</span>
                      </h3>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="text-xs font-bold text-sky-800">{place.specialty}</div>
                      <div className="flex flex-wrap gap-1">
                        {place.closedDays?.includes(3) && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                            ⛔ Fermé le mercredi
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
                    <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">{place.description}</p>

                    {place.wildlife && place.wildlife.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2.5">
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
                      <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5 mt-2.5 text-[11px] text-sky-950">
                        ❄️ <strong>Accès hiver :</strong> {place.winterAccessNote}
                      </div>
                    )}

                    <div
                      className={`rounded-2xl border p-2.5 mt-3 text-[11px] flex items-start gap-1.5 ${
                        isAvoid
                          ? 'bg-rose-100/70 border-rose-200 text-rose-950'
                          : 'bg-amber-50/80 border-amber-200/80 text-amber-950'
                      }`}
                    >
                      {isAvoid ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <span>{place.redditVerdict}</span>
                    </div>

                    <div className="text-[11px] text-slate-600 mt-2.5">
                      <strong>🚐 Parking MH-A :</strong> {place.rvParkingNote}
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 sm:px-5 sm:pb-5 flex items-center gap-2">
                  <a
                    href={place.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold text-white transition ${
                      isAvoid ? 'bg-rose-600 hover:bg-rose-500' : 'bg-sky-600 hover:bg-sky-500'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Google Maps
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {place.phone && (
                    <a
                      href={`tel:${place.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap"
                      title={`Appeler ${place.phone}`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {place.phone}
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
