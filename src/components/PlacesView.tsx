import { useMemo, useState } from 'react';
import { Search, Star, Utensils } from 'lucide-react';
import { PLACES } from '../data/places';
import { RV_SPOTS } from '../data/rvSpots';
import type { PlaceCategory, RegionZone } from '../types';
import { PLACE_CATEGORY_META, ZONE_LABELS } from '../utils/labels';
import { PlaceCard } from './shared/PlaceCard';
import { RvSpotCard } from './shared/RvSpotCard';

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
    if ((category !== 'all' && category !== 'camping_rv') || onlySaved) return [];
    if (category === 'all' && !onlyFreeCamping) return [];
    const q = query.trim().toLowerCase();
    return RV_SPOTS.filter((s) => {
      if (zone !== 'all' && s.zone !== zone) return false;
      if (onlyFreeCamping && !s.isFree) return false;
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

      {filteredCampingSpots.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h3 className="text-base font-extrabold text-[#0F233A]">
              🏕️ Spots Camping-Car, Gratuits ($0) &amp; Payants — Avec Services Inclus ({filteredCampingSpots.length})
            </h3>
            <span className="text-xs text-slate-500">Vérifié iOverlander &amp; Reddit Février</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredCampingSpots.map((spot) => (
              <RvSpotCard key={spot.id} spot={spot} />
            ))}
          </div>
        </section>
      )}

      {filteredPlaces.length === 0 && filteredCampingSpots.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          Aucune adresse ne correspond à vos filtres actuels.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredPlaces.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              isFavorite={Boolean(favoritePlaces[place.id])}
              onToggleFavorite={onToggleFavoritePlace}
            />
          ))}
        </div>
      )}
    </div>
  );
}
