import type { ChecklistItem } from '../types';

export const RENTAL_INFO = {
  quoteRef: 'SOZ885450-1',
  renterName: 'Jean Rene Lack Mordacq',
  passengers: 5,
  authorizedDrivers: 1,
  vehicleModel: 'CanaDream MH-A Maxi Motorhome',
  vehicleDimensions: '~9,0 m (28–30 ft) · Classe C · Certifié hiver jusqu’à -30°C',
  quoteExpiration: 'Jeudi 17 déc. 2026 à 10h39 MST',
  pickup: {
    dateLabel: 'Ven. 19 févr. 2027',
    timeWindow: '13h00 – 16h00',
    address: '292154 Crosspointe Drive, Rocky View County, AB, T4A 0V2',
    coords: { lat: 51.2016, lng: -113.9912 },
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=CanaDream+Calgary+292154+Crosspointe+Drive+Rocky+View+County+AB',
  },
  dropoff: {
    dateLabel: 'Lun. 1er mars 2027',
    timeWindow: '08h00 – 12h00',
    address: '292154 Crosspointe Drive, Rocky View County, AB, T4A 0V2',
  },
  nights: 10,
  days: 11,
  phoneLocal: '+1 403-259-5447',
  phoneTollFree: '+1 800-347-7126',
  website: 'https://www.canadream.com',
  pricing: {
    totalCad: 3018.54,
    depositNowCad: 500.0,
    gstIncludedCad: 143.74,
    savingsCad: 1334.2,
    zeroLiabilityIncluded: true,
    usDrivingFeeIncluded: true,
    generatorFreeWinter: true,
    kitchenKitIncluded: true,
    beddingKitsCount: 5,
    extraKmRateCad: 0.45,
    extraKmRateNote: 'Tarif absent du devis SOZ885450-1 (0,45 CAD/km = estimation à confirmer chez CanaDream)',
  },
  includedKm: {
    basePerNight: 1000, // 10 nuits x 100 km
    winterPromoFree: 500, // 1x Forfait 500km gratuit
    purchasedPacks: 2400, // 3x Forfait 800km ($930)
    totalKm: 3900,
  },
  winterRules: [
    {
      id: 'arctic-pac',
      title: 'Interrupteur « Arctic Pac » toujours sur ON',
      severity: 'critical' as const,
      summary:
        'Le MH-A dispose de coussins chauffants sur les réservoirs d’eaux usées. Laissez l’Arctic Pac activé en permanence pour utiliser eau, douche et WC même par -20°C.',
    },
    {
      id: 'furnace-18',
      title: 'Chauffage cellule à 18°C minimum 24h/24',
      severity: 'critical' as const,
      summary:
        'À l’arrêt (y compris pendant que vous skiez !), laissez le thermostat sur HEAT + AUTO à 18°C (64°F). ÉTEIGNEZ le chauffage au propane en roulant (utilisez le chauffage cabine arrière).',
    },
    {
      id: 'propane-quarter',
      title: 'Remplir le Propane avant 1/4 de jauge',
      severity: 'warning' as const,
      summary:
        'Par grand froid, le chauffage consomme beaucoup : un plein tient 3 à 5 jours. Ne descendez jamais sous 1/4 pour éviter de geler le réseau d’eau pendant la nuit.',
    },
    {
      id: 'generator-fuel',
      title: 'Carburant moteur > 1/2 plein pour le Générateur',
      severity: 'warning' as const,
      summary:
        'Le générateur (usage gratuit sur votre devis hiver !) puise dans le réservoir d’essence du porteur et se coupe automatiquement sous 1/4 de plein. Gardez toujours > 1/2 plein.',
    },
    {
      id: 'driver-alert',
      title: 'Alerte Devis : 1 seul conducteur autorisé',
      severity: 'critical' as const,
      summary:
        'Votre devis indique « Conducteurs autorisés : 1 ». Pour ~3 500 km sur routes enneigées et cols (Teton Pass / I-15), ajoutez au moins un 2e conducteur au comptoir CanaDream (permis + passeport + CB).',
    },
    {
      id: 'border-usda',
      title: 'Frontière US (Coutts / Sweetgrass) : Règles USDA',
      severity: 'info' as const,
      summary:
        'Les douanes US confisquent agrumes, avocats, fruits/légumes frais et viandes canadiennes. Ne faites PAS le gros plein de courses à Calgary : achetez votre frais juste après la frontière au Walmart de Great Falls (MT).',
    },
  ],
};

export const CHECKLIST_ITEMS: ChecklistItem[] = [
  // Avant le départ
  {
    id: 'pre-1',
    category: 'Avant le départ',
    text: 'Confirmer et payer l’acompte du devis SOZ885450-1 avant le 17 déc. 2026 à 10h39 MST',
    critical: true,
  },
  {
    id: 'pre-2',
    category: 'Avant le départ',
    text: 'Réserver OBLIGATOIREMENT les jours de ski Jackson Hole avec les 5 pass Mountain Collective',
    critical: true,
  },
  {
    id: 'pre-3',
    category: 'Avant le départ',
    text: 'Réserver en ligne le parking nuit RV Lot 2 à Grand Targhee ($43.20/nuit en ligne vs $48 guichet · 1–5 nuits · chaînes obligatoires · générateur interdit 22h–7h)',
    critical: true,
  },
  {
    id: 'pre-4',
    category: 'Avant le départ',
    text: 'Faire les 5 ESTA ($40/pers.) ET payer le formulaire I-94 terrestre ($30/pers. via l’app CBP One avant Coutts) = $350 USD pour 5',
    critical: true,
  },
  {
    id: 'pre-5',
    category: 'Avant le départ',
    text: 'Ajouter un 2e conducteur au dossier CanaDream + vérifier limite carte bancaire pour caution CAD $500',
  },
  {
    id: 'pre-6',
    category: 'Avant le départ',
    text: 'Compléter en ligne l’auto-certification obligatoire WY22 SAFE PASS (concerne TOUS les camping-cars, remorques et véhicules > 10 000 lbs)',
  },
  {
    id: 'pre-8',
    category: 'Avant le départ',
    text: 'Appeler Fireside Resort (+1 307-733-1177) pour confirmer l’ouverture hivernale (The Dyrt indique 1er mai–15 oct. ; Plan B : Targhee Lot 2 jusqu’à 5 nuits ou Victor)',
    critical: true,
  },
  {
    id: 'pre-7',
    category: 'Avant le départ',
    text: 'Télécharger cartes hors-ligne Google Maps + applications MDT (Montana), WYDOT (Wyoming), UDOT (Utah) et iOverlander',
  },

  // Prise en main Calgary
  {
    id: 'pick-1',
    category: 'Prise en main Calgary',
    text: 'Tester avec le technicien : interrupteur Arctic Pac, chauffage 18°C, générateur, boiler eau chaude et niveau propane plein',
    critical: true,
  },
  {
    id: 'pick-2',
    category: 'Prise en main Calgary',
    text: 'Vérifier les 5 kits literie, le kit cuisine, la présence de chaînes / pneus M+S et le papier toilette spécial RV (4 rouleaux)',
  },
  {
    id: 'pick-3',
    category: 'Prise en main Calgary',
    text: 'Récupérer les papiers d’autorisation conduite USA + assurance + carte grise dans la boîte à gants',
    critical: true,
  },
  {
    id: 'pick-4',
    category: 'Prise en main Calgary',
    text: 'Acheter 2 bidons d’antigel rose RV (-50°C) + eau potable en bidons (secours) à Canadian Tire / Walmart avant de partir',
  },

  // Routine Hiver MH-A
  {
    id: 'win-1',
    category: 'Routine Hiver MH-A',
    text: 'Chaque matin avant de rouler : couper le propane/chauffage cellule, débrancher 110V, vérifier verrouillage placards & trappes',
    critical: true,
  },
  {
    id: 'win-2',
    category: 'Routine Hiver MH-A',
    text: 'À chaque stationnement ski : réactiver le chauffage à 18°C min (jamais OFF !), ouvrir les placards sous évier si nuit < -15°C',
  },
  {
    id: 'win-3',
    category: 'Routine Hiver MH-A',
    text: 'Toujours appeler les RV Parks / stations de vidange LE MATIN MÊME pour confirmer que les tuyaux ne sont pas gelés',
  },
  {
    id: 'win-4',
    category: 'Routine Hiver MH-A',
    text: 'Garder le réservoir d’essence > 1/2 et le propane > 1/4 (sinon le générateur refuse de démarrer)',
  },

  // Retour Calgary
  {
    id: 'ret-1',
    category: 'Retour Calgary',
    text: 'Vidanger eaux noires & grises + faire le plein d’essence et de propane près de Balzac / CrossIron avant restitution',
    critical: true,
  },
  {
    id: 'ret-2',
    category: 'Retour Calgary',
    text: 'Relever le compteur kilométrique final (budget inclus : 3 900 km) et restituer avant 12h00 le lun. 1er mars 2027',
  },
];
