import { MapPin, Phone } from 'lucide-react';
import type { RvSpot } from '../../types';
import { assetUrl } from '../../utils/assetUrl';
import { RV_CATEGORY_META, WINTER_STATUS_META } from '../../utils/labels';
import { getRvVisualMeta } from '../../utils/mapExport';

interface RvSpotCardProps {
  spot: RvSpot;
  compact?: boolean;
}

export function RvSpotCard({ spot, compact = false }: RvSpotCardProps) {
  const rvMeta = getRvVisualMeta(spot);
  return (
    <article
      className={`rounded-3xl border overflow-hidden flex flex-col justify-between ${
        spot.category === 'warning_no_camp'
          ? 'bg-rose-50/60 border-rose-200'
          : 'bg-white border-slate-200/80 shadow-xs'
      }`}
    >
      <div>
        <div className={`relative ${compact ? 'h-36' : 'aspect-[16/10]'} bg-slate-200 overflow-hidden`}>
          <img
            src={assetUrl(spot.image)}
            alt={spot.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
          <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1">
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
                style={{ backgroundColor: rvMeta.hex }}
                className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full text-white shadow-xs"
              >
                {spot.isFree ? '✅ GRATUIT ($0)' : '💳 PAYANT'}
              </span>
            ) : spot.isRecommended ? (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-600 text-white">
                ★ Validé Hiver
              </span>
            ) : null}
          </div>
          <div className="absolute bottom-2.5 left-3.5 right-3.5 text-white">
            <div className="text-[11px] font-semibold text-sky-200 truncate">{spot.address}</div>
            <h3 className="text-sm sm:text-base font-extrabold leading-tight line-clamp-2">{spot.name}</h3>
          </div>
        </div>

        <div className="p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="text-xs font-extrabold text-[#0F233A]">{spot.priceEstimate}</span>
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
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-900">
              Ce qui est inclus / exclu :
            </div>
            {spot.includedAmenities.map((inc, idx) => (
              <div key={idx} className="text-[11px] text-slate-700 leading-snug">
                {inc}
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 text-[11px] text-slate-700">
            <strong>iOverlander :</strong> {spot.ioverlanderNotes}
          </div>
          {!compact && spot.services.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {spot.services.map((srv) => (
                <span
                  key={srv}
                  className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] text-slate-700"
                >
                  {srv}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 flex items-center gap-2 pt-2 border-t border-slate-100">
        <a
          href={spot.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
        >
          <MapPin className="w-3.5 h-3.5" />
          Maps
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
  );
}
