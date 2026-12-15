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
      image: '/images/real-canadream-calgary.jpg',
      tempBadge: '🚨 Dès 0°C (24h/24)',
      whatIsIt:
        'Coussins électriques collés sous les réservoirs d’eaux grises/noires pour empêcher la vidange de se transformer en bloc de glace.',
      alertThreshold:
        'Dès que la température passe sous 0°C : un oubli = vannes bloquées par la glace et 0 douche/WC jusqu’au dégel en garage.',
      actionReflex:
        'Allumer l’interrupteur Arctic Pac au départ de Calgary et ne JAMAIS l’éteindre jusqu’au retour (même en roulant).',
      summary:
        'Le MH-A dispose de coussins chauffants sur les réservoirs d’eaux usées. Laissez l’Arctic Pac activé en permanence pour utiliser eau, douche et WC même par -20°C.',
    },
    {
      id: 'furnace-18',
      title: 'Chauffage cellule à 18°C minimum 24h/24',
      severity: 'critical' as const,
      image: '/images/real-rv-propane-1.jpg',
      tempBadge: '🚨 < 0°C à l’arrêt',
      whatIsIt:
        'Le chauffage au propane souffle de l’air chaud dans les coffres où passent les tuyaux d’eau sous l’évier et la douche.',
      alertThreshold:
        'Si vous coupez le chauffage pour « économiser » pendant une journée de ski à -10°C, les durites éclatent en moins de 4 heures.',
      actionReflex:
        'Stationné = thermostat sur HEAT + AUTO à 18°C (64°F) + ouvrir les portes de placard sous évier la nuit. En roulant = OFF propane !',
      summary:
        'À l’arrêt (y compris pendant que vous skiez !), laissez le thermostat sur HEAT + AUTO à 18°C (64°F). ÉTEIGNEZ le chauffage au propane en roulant (utilisez le chauffage cabine arrière).',
    },
    {
      id: 'propane-quarter',
      title: 'Remplir le Propane avant 1/4 de jauge',
      severity: 'warning' as const,
      image: '/images/real-rv-propane-3.jpg',
      tempBadge: '⚠️ Jauge < 25 %',
      whatIsIt:
        'Réservoir principal qui alimente le chauffage nuit/jour, la plaque de cuisson et le chauffe-eau.',
      alertThreshold:
        'À -20°C, un plein tient 3 à 5 jours max. Tomber en panne sèche à 3h du matin au pied de Targhee = nuit glaciale + tuyaux gelés.',
      actionReflex:
        'Refaire le plein dès 1/3 ou 1/4 chez Owenhouse Ace (Bozeman), Tractor Supply (Driggs) ou Pilot SLC (~$3.50/gal).',
      summary:
        'Par grand froid, le chauffage consomme beaucoup : un plein tient 3 à 5 jours. Ne descendez jamais sous 1/4 pour éviter de geler le réseau d’eau pendant la nuit.',
    },
    {
      id: 'generator-fuel',
      title: 'Essence moteur > 1/2 plein pour le Générateur',
      severity: 'warning' as const,
      image: '/images/real-rv-flying-j.jpg',
      tempBadge: '⚠️ Essence < 50 %',
      whatIsIt:
        'Groupe électrogène 110V embarqué (usage gratuit sur votre devis hiver !) pour micro-ondes, prises 110V et recharge batterie.',
      alertThreshold:
        'Sécurité constructeur : sous 1/4 d’essence dans le réservoir du Ford E-450, le générateur se coupe tout seul pour ne pas vous laisser en panne.',
      actionReflex:
        'Ne jamais dormir sur un parking gratuit ($0) avec moins d’1/2 plein d’essence ; couper le générateur pendant les heures calmes (ex. 22h–7h à Targhee).',
      summary:
        'Le générateur (usage gratuit sur votre devis hiver !) puise dans le réservoir d’essence du porteur et se coupe automatiquement sous 1/4 de plein. Gardez toujours > 1/2 plein.',
    },
    {
      id: 'driver-alert',
      title: 'Cols enneigés, WY22 SAFE PASS & 2e Conducteur',
      severity: 'critical' as const,
      image: '/images/spot-teton-pass.jpg',
      tempBadge: '🚨 Neige / 3,40 m haut',
      whatIsIt:
        'Le MH-A mesure 9 m de long, 3,40 m de haut et pèse > 6,5 tonnes (> 10 000 lbs) sans 4×4.',
      alertThreshold:
        'Teton Pass (pente 10 %), Little Cottonwood (chaînes obligatoires) et 1 seul conducteur sur le devis actuel = fatigue et risque majoré.',
      actionReflex:
        'Ajouter un 2e conducteur au comptoir Calgary, remplir le WY22 SAFE PASS en ligne, et contourner Teton Pass par Alpine dès qu’il neige.',
      summary:
        'Votre devis indique « Conducteurs autorisés : 1 ». Pour ~3 500 km sur routes enneigées et cols (Teton Pass / I-15), ajoutez au moins un 2e conducteur au comptoir CanaDream (permis + passeport + CB).',
    },
    {
      id: 'border-usda',
      title: 'Frontière US (Coutts / Sweetgrass) : Règles USDA',
      severity: 'info' as const,
      image: '/images/real-store-walmart.jpg',
      tempBadge: '🛃 Douane Canada → US',
      whatIsIt:
        'Contrôle agricole américain strict sur les aliments frais traversant la frontière canadienne.',
      alertThreshold:
        'Agrumes, avocats, tomates, pommes et toute viande crue canadienne achetée à Calgary sont confisqués (amende possible si non déclarés).',
      actionReflex:
        'Prendre uniquement pâtes/riz/café à Calgary, passer Coutts avec ESTA + I-94 CBP One prêts, puis faire le vrai plein au Walmart de Great Falls !',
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
    emoji: '🚐',
    title: 'Confirmer le devis CanaDream MH-A (#SOZ885450-1)',
    when: 'Avant 17 déc. 2026',
    why: 'Payer l’acompte CAD $500 avant l’expiration du tarif promo hiver (10h39 MST).',
    text: 'Confirmer et payer l’acompte du devis SOZ885450-1 avant le 17 déc. 2026 à 10h39 MST',
    critical: true,
  },
  {
    id: 'pre-2',
    category: 'Avant le départ',
    emoji: '🎟️',
    title: 'Réserver vos dates ski à Jackson Hole (Mountain Collective)',
    when: 'Dès l’ouverture (J-30+)',
    why: 'Sans réservation avec compte JH + MCP ID avant 11h00 le jour J, le portique refuse le pass !',
    text: 'Réserver OBLIGATOIREMENT les jours de ski Jackson Hole avec les 5 pass Mountain Collective',
    critical: true,
  },
  {
    id: 'pre-3',
    category: 'Avant le départ',
    emoji: '🅿️',
    title: 'Réserver le parking RV nuit Lot 2 à Grand Targhee',
    when: 'J-14 à J-7',
    why: '$43.20/nuit en ligne (vs $48 sur place) pour dormir au pied des pistes (max 5 nuits, chaînes requises, silence 22h–7h).',
    text: 'Réserver en ligne le parking nuit RV Lot 2 à Grand Targhee ($43.20/nuit en ligne vs $48 guichet · 1–5 nuits · chaînes obligatoires · générateur interdit 22h–7h)',
    critical: true,
  },
  {
    id: 'pre-4',
    category: 'Avant le départ',
    emoji: '🛂',
    title: 'Faire les 5 ESTA + I-94 terrestre (app CBP One)',
    when: 'J-30 à J-3',
    why: '$40 ESTA + $30 I-94 = $350 USD pour 5 · Évite 1h30 de queue à la douane de Sweetgrass.',
    text: 'Faire les 5 ESTA ($40/pers.) ET payer le formulaire I-94 terrestre ($30/pers. via l’app CBP One avant Coutts) = $350 USD pour 5',
    critical: true,
  },
  {
    id: 'pre-5',
    category: 'Avant le départ',
    emoji: '🪪',
    title: 'Préparer un 2e conducteur (permis + passeport + CB)',
    when: 'Avant le départ',
    why: 'Le devis actuel n’autorise qu’un seul conducteur pour ~3 400 km de cols d’hiver.',
    text: 'Ajouter un 2e conducteur au dossier CanaDream + vérifier limite carte bancaire pour caution CAD $500',
  },
  {
    id: 'pre-6',
    category: 'Avant le départ',
    emoji: '🛣️',
    title: 'Remplir le formulaire gratuit WY22 SAFE PASS (Teton Pass)',
    when: 'Avant d’entrer au WY',
    why: 'Obligatoire au Wyoming pour tout véhicule/camping-car > 10 000 lbs.',
    text: 'Compléter en ligne l’auto-certification obligatoire WY22 SAFE PASS (concerne TOUS les camping-cars, remorques et véhicules > 10 000 lbs)',
  },
  {
    id: 'pre-8',
    category: 'Avant le départ',
    emoji: '📞',
    title: 'Appeler Fireside Resort Wilson (+1 307-733-1177)',
    when: 'Avant févr. 2027',
    why: 'Confirmer l’accueil RV 30A en février (sinon Plan B : prolonger Targhee Lot 2 ou nuit Alpine WY).',
    text: 'Appeler Fireside Resort (+1 307-733-1177) pour confirmer l’ouverture hivernale (The Dyrt indique 1er mai–15 oct. ; Plan B : Targhee Lot 2 jusqu’à 5 nuits ou Victor)',
    critical: true,
  },
  {
    id: 'pre-7',
    category: 'Avant le départ',
    emoji: '📥',
    title: 'Télécharger l’app + carte .KML/.GPX hors-ligne',
    when: 'Sur le Wi-Fi avant départ',
    why: 'Réseau 4G quasi nul dans Gallatin Canyon, Yellowstone et Little Cottonwood.',
    text: 'Télécharger cartes hors-ligne Google Maps + applications MDT (Montana), WYDOT (Wyoming), UDOT (Utah) et iOverlander',
  },

  // Prise en main Calgary
  {
    id: 'pick-1',
    category: 'Prise en main Calgary',
    emoji: '🔥',
    title: 'Tester Arctic Pac, chauffage 18°C, générateur & propane',
    when: 'Ven. 19 févr. (Dépôt)',
    why: 'Ne quittez jamais le dépôt CanaDream sans voir le technicien démarrer le chauffage et le générateur.',
    text: 'Tester avec le technicien : interrupteur Arctic Pac, chauffage 18°C, générateur, boiler eau chaude et niveau propane plein',
    critical: true,
  },
  {
    id: 'pick-2',
    category: 'Prise en main Calgary',
    emoji: '⛓️',
    title: 'Vérifier chaînes à neige, pneus M+S et 5 kits literie',
    when: 'Ven. 19 févr. (Dépôt)',
    why: 'Grand Targhee Lot 2 et les canyons Utah imposent des chaînes à bord dès qu’il neige.',
    text: 'Vérifier les 5 kits literie, le kit cuisine, la présence de chaînes / pneus M+S et le papier toilette spécial RV (4 rouleaux)',
  },
  {
    id: 'pick-3',
    category: 'Prise en main Calgary',
    emoji: '📄',
    title: 'Récupérer papiers conduite USA + carte grise + assurance',
    when: 'Ven. 19 févr. (Dépôt)',
    why: 'Indispensables au poste frontière américain de Coutts / Sweetgrass.',
    text: 'Récupérer les papiers d’autorisation conduite USA + assurance + carte grise dans la boîte à gants',
    critical: true,
  },
  {
    id: 'pick-4',
    category: 'Prise en main Calgary',
    emoji: '🧴',
    title: 'Acheter 2 bidons d’antigel rose RV (-50°C) + eau secours',
    when: 'Ven. 19 févr. (Balzac)',
    why: 'À verser dans les siphons (évier/douche) en cas de chute sous -25°C + réserve si cuve gelée.',
    text: 'Acheter 2 bidons d’antigel rose RV (-50°C) + eau potable en bidons (secours) à Canadian Tire / Walmart avant de partir',
  },

  // Routine Hiver MH-A
  {
    id: 'win-1',
    category: 'Routine Hiver MH-A',
    emoji: '🚐',
    title: 'Check départ matin : couper chauffage propane & 110V',
    when: 'Chaque matin (8h00)',
    why: 'Rouler avec le propane allumé est interdit et dangereux ; débrancher le câble 110V avant d’avancer !',
    text: 'Chaque matin avant de rouler : couper le propane/chauffage cellule, débrancher 110V, vérifier verrouillage placards & trappes',
    critical: true,
  },
  {
    id: 'win-2',
    category: 'Routine Hiver MH-A',
    emoji: '🌡️',
    title: 'En arrivant aux pistes/parking : chauffage sur 18°C min',
    when: 'À chaque arrêt',
    why: 'Maintient la cellule hors gel pendant les 6h de ski ; ouvrir les placards sous évier la nuit si < -15°C.',
    text: 'À chaque stationnement ski : réactiver le chauffage à 18°C min (jamais OFF !), ouvrir les placards sous évier si nuit < -15°C',
  },
  {
    id: 'win-3',
    category: 'Routine Hiver MH-A',
    emoji: '📞',
    title: 'Appeler les bornes de vidange le matin même',
    when: 'Avant chaque détour eau',
    why: 'En février, beaucoup de robinets extérieurs gèlent temporairement selon la météo du jour.',
    text: 'Toujours appeler les RV Parks / stations de vidange LE MATIN MÊME pour confirmer que les tuyaux ne sont pas gelés',
  },
  {
    id: 'win-4',
    category: 'Routine Hiver MH-A',
    emoji: '⛽',
    title: 'Toujours garder Essence > 1/2 et Propane > 1/4',
    when: 'Tous les jours',
    why: 'Sous 1/4 d’essence, le générateur 110V coupe ; sous 1/4 de propane, risque de panne de chauffage la nuit.',
    text: 'Garder le réservoir d’essence > 1/2 et le propane > 1/4 (sinon le générateur refuse de démarrer)',
  },

  // Retour Calgary
  {
    id: 'ret-1',
    category: 'Retour Calgary',
    emoji: '💧',
    title: 'Vidanger eaux noires/grises + plein essence & propane',
    when: 'Lun. 1er mars matin',
    why: 'CanaDream facture des frais de nettoyage/vidange/carburant majorés si le MH-A n’est pas vidé et plein.',
    text: 'Vidanger eaux noires & grises + faire le plein d’essence et de propane près de Balzac / CrossIron avant restitution',
    critical: true,
  },
  {
    id: 'ret-2',
    category: 'Retour Calgary',
    emoji: '⏱️',
    title: 'Noter le compteur km & rendre avant 12h00',
    when: 'Lun. 1er mars < 12h',
    why: 'Vérifier les 3 900 km inclus vs odomètre final et éviter toute pénalité de retard.',
    text: 'Relever le compteur kilométrique final (budget inclus : 3 900 km) et restituer avant 12h00 le lun. 1er mars 2027',
  },
];
