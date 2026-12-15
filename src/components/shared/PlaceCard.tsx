import { AlertTriangle, ExternalLink, MapPin, Phone, Sparkles, Star } from 'lucide-react';
import type { Place } from '../../types';
import { assetUrl } from '../../utils/assetUrl';
import { PLACE_CATEGORY_META } from '../../utils/labels';

interface PlaceCardProps {
  place: Place;
  isFavorite?: boolean;
  onToggleFavorite?: (placeId: string) => void;
  compact?: boolean;
}

export function PlaceCard({
  place,
  isFavorite = false,
  onToggleFavorite,
  compact = false,
}: PlaceCardProps) {
  const isAvoid = place.category === 'avoid';
  return (
    <article
      className={`group rounded-3xl border overflow-hidden flex flex-col justify-between transition ${
        isAvoid
          ? 'bg-rose-50/60 border-rose-200'
          : 'bg-white border-slate-200/80 hover:border-sky-300 shadow-xs hover:shadow-xl'
      }`}
    >
      <div>
        <div className={`relative ${compact ? 'h-44' : 'aspect-[16/10]'} bg-slate-200 overflow-hidden`}>
          <img
            src={assetUrl(place.image)}
            alt={place.name}
            loading="lazy"
            decoding="async"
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
              {onToggleFavorite && (
                <button
                  onClick={() => onToggleFavorite(place.id)}
                  title="Ajouter aux favoris"
                  className="p-1.5 rounded-full bg-black/50 backdrop-blur-md hover:bg-black/70 cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : 'text-white'}`}
                  />
                </button>
              )}
            </div>
          </div>
          <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
            <div className="text-[11px] font-semibold text-sky-200 truncate">{place.city}</div>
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
}
