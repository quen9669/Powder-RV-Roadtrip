import type { PlaceCategory, RegionZone, RvSpotCategory, WinterStatus } from '../types';

export const ZONE_LABELS: Record<RegionZone, string> = {
  calgary: '🇨🇦 Calgary & Banff (AB)',
  bozeman_bigsky: '🏔️ Bozeman & Big Sky (MT)',
  driggs_targhee: '❄️ Driggs & Grand Targhee (ID/WY)',
  jackson: '🤠 Jackson Hole & Wilson (WY)',
  slc_cottonwoods: '🎿 Salt Lake, Alta & Snowbird (UT)',
  en_route: '🛣️ Corridor I-15 & Étapes Route',
};

export const RV_CATEGORY_META: Record<
  RvSpotCategory,
  { label: string; emoji: string; colorClass: string; hex: string }
> = {
  rv_park: {
    label: 'Camping / RV Park Hiver',
    emoji: '🚐',
    colorClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    hex: '#15803D',
  },
  overnight_lot: {
    label: 'Parking RV / Navette Ski',
    emoji: '🚌',
    colorClass: 'bg-sky-50 text-sky-800 border-sky-200',
    hex: '#0284C7',
  },
  boondocking: {
    label: 'Halte Transit / Autonome',
    emoji: '🛣️',
    colorClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    hex: '#4F46E5',
  },
  dump_station: {
    label: 'Vidange Eaux Usées',
    emoji: '💧',
    colorClass: 'bg-amber-50 text-amber-800 border-amber-200',
    hex: '#D97706',
  },
  propane: {
    label: 'Station Propane',
    emoji: '🔥',
    colorClass: 'bg-orange-50 text-orange-800 border-orange-200',
    hex: '#EA580C',
  },
  warning_no_camp: {
    label: 'Zone Interdite / Alerte',
    emoji: '⛔',
    colorClass: 'bg-rose-50 text-rose-800 border-rose-200',
    hex: '#DC2626',
  },
};

export const WINTER_STATUS_META: Record<
  WinterStatus,
  { label: string; badgeClass: string }
> = {
  open_winter: {
    label: '✅ Ouvert Hiver',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  call_ahead: {
    label: '📞 Appeler le matin (gel)',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  limited_winter: {
    label: '⚡ Mode Hiver (élec sans vidange)',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  closed_winter: {
    label: '🚫 Fermé / Interdit Février',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
  },
};

export const PLACE_CATEGORY_META: Record<
  PlaceCategory,
  { label: string; emoji: string; badgeClass: string; hex: string }
> = {
  national_park: {
    label: '🏞️ Parcs & Faune Hiver',
    emoji: '🦌',
    badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    hex: '#059669',
  },
  groceries: {
    label: '🛒 Supermarchés & Courses',
    emoji: '🛒',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    hex: '#334155',
  },
  ski_shop: {
    label: '🎿 Location, Fartage & Bootfit',
    emoji: '🎿',
    badgeClass: 'bg-cyan-50 text-cyan-900 border-cyan-200',
    hex: '#0891B2',
  },
  ipa_brewery: {
    label: '🍺 IPA & Brasseries',
    emoji: '🍺',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    hex: '#D97706',
  },
  american_food: {
    label: '🍔 Grosse Bouffe US',
    emoji: '🍔',
    badgeClass: 'bg-orange-50 text-orange-900 border-orange-200',
    hex: '#EA580C',
  },
  apres_ski: {
    label: '🍻 Après-Ski & Saloons',
    emoji: '🍻',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    hex: '#7E22CE',
  },
  restaurant: {
    label: '🍜 Restos & Tables',
    emoji: '🍜',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    hex: '#C2410C',
  },
  breakfast: {
    label: '🥐 Petit-Déj & Bakery',
    emoji: '🥐',
    badgeClass: 'bg-yellow-50 text-yellow-900 border-yellow-200',
    hex: '#CA8A04',
  },
  hot_springs: {
    label: '♨️ Sources Chaudes',
    emoji: '♨️',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    hex: '#0D9488',
  },
  see: {
    label: '📸 À Voir / Musées',
    emoji: '📸',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    hex: '#0284C7',
  },
  avoid: {
    label: '⚠️ À Éviter / Pièges',
    emoji: '⚠️',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    hex: '#DC2626',
  },
};
