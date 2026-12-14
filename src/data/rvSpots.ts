import type { RvSpot } from '../types';

export const RV_SPOTS: RvSpot[] = [
  // ================= CALGARY & BANFF =================
  {
    id: 'rv-canadream-calgary',
    name: 'CanaDream Calgary (Dépôt Départ / Retour)',
    zone: 'calgary',
    category: 'rv_park',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 51.2016, lng: -113.9912 },
    image: '/images/real-canadream-calgary.jpg',
    address: '292154 Crosspointe Drive, Rocky View County, AB T4A 0V2',
    phone: '+1 403-259-5447',
    priceEstimate: 'Devis CAD $3,018.54 (10 nuits)',
    includedAmenities: [
      '✅ Prise en charge MH-A Maxi Motorhome (13h–16h)',
      '✅ 3 900 km + Générateur gratuit + Frais US inclus',
      '✅ 5 kits literie + kit cuisine + Zéro franchise',
      '💳 2e conducteur en option (~CAD $150 au comptoir)',
    ],
    services: ['Prise en charge 13h–16h', 'Retour 08h–12h', 'Briefing hiver MH-A'],
    summary:
      'Point de départ le ven. 19 févr. 2027 et retour le lun. 1er mars 2027. Situé juste au nord de Calgary près de CrossIron Mills.',
    ioverlanderNotes:
      'Vérifiez le niveau de propane, l’interrupteur Arctic Pac et demandez le rajout d’un 2e conducteur au comptoir avant de partir.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=CanaDream+292154+Crosspointe+Drive+Rocky+View+County+AB',
  },
  {
    id: 'rv-stoney-nakoda-free',
    name: 'Stoney Nakoda Resort & Casino — Nuit RV GRATUITE (Calgary / Banff)',
    zone: 'calgary',
    category: 'boondocking',
    winterStatus: 'call_ahead',
    pricingType: 'free',
    isFree: true,
    coords: { lat: 51.1066, lng: -115.0169 },
    image: '/images/real-rv-free-stoney-nakoda.jpg',
    address: '888 Nakoda Way, Mînî Thnî (Morley), AB T0L 1N0 (Trans-Canada Hwy 1)',
    phone: '+1 403-881-2830',
    priceEstimate: 'GRATUIT ($0 · confirmer au +1 403-881-2830)',
    includedAmenities: [
      '✅ Stationnement nuit RV gratuit 24/7 (pass à la réception)',
      '✅ Parking déneigé sur la Trans-Canada Hwy 1 + resto/casino',
      '✅ Station de vidange signalée sur site (Campendium — appeler si dégelée)',
      '❌ Sans électricité · Hotels.com signale parfois des frais : confirmer par tél.',
    ],
    services: ['Nuit gratuite enregistrée', 'Accès direct Trans-Canada Hwy 1', 'À 30 min de Banff'],
    summary:
      'Meilleur repli gratuit entre Calgary et Banff/Lake Louise sur la Hwy 1 (Alberta) : la réception délivre un permis pare-brise. Campendium signale une vidange sur site — appelez pour confirmer gratuité et gel.',
    verified: { source: 'Stoney Nakoda / Campendium / iOverlander', verifiedAt: '2026-12', status: 'call' },
    ioverlanderNotes:
      'Passez obligatoirement au bureau d’accueil/sécurité à l’arrivée pour enregistrer votre plaque gratuitement. Stationnez dans la zone RV/poids lourds dédiée. Très venteux parfois.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Stoney+Nakoda+Resort+Casino+Morley+AB',
    isRecommended: true,
  },
  {
    id: 'rv-balzac-dump',
    name: 'Flying J Balzac / CrossIron (Carburant & Vidange retour)',
    zone: 'calgary',
    category: 'dump_station',
    winterStatus: 'call_ahead',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 51.2089, lng: -114.0005 },
    image: '/images/real-rv-balzac.jpg',
    address: '292080 Wagon Wheel Rd, Rocky View County, AB',
    phone: '+1 403-274-5780',
    priceEstimate: '~$10–$15 CAD vidange (si dégelé) · Parking transit toléré',
    includedAmenities: [
      '✅ Pompes essence/diesel voies larges RV 24/7',
      '✅ Cafétéria, toilettes & supérette 24h/24',
      '💳 Vidange eaux usées payante (~$10–$15 si non gelée)',
      '❌ Douches payantes (~$15 CAD)',
    ],
    services: ['Essence / Diesel voies RV', 'Propane (selon dispo)', 'À 3 min de CanaDream'],
    summary:
      'Halte ultra-pratique à 3 min du dépôt CanaDream pour faire le plein final et vérifier la vidange avant restitution.',
    ioverlanderNotes:
      'En février en Alberta (-15°C possibles), certaines bornes extérieures gèlent : vérifiez avec CanaDream si une vidange chauffée sur place est incluse pour le retour.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Flying+J+Travel+Center+Balzac+Alberta',
    isRecommended: true,
  },
  {
    id: 'rv-banff-tunnel',
    name: 'Tunnel Mountain Village II (Banff — Option Boucle Confort)',
    zone: 'calgary',
    category: 'rv_park',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 51.1895, lng: -115.5396 },
    image: '/images/real-banff-johnston.jpg',
    address: 'Tunnel Mountain Rd, Banff, AB',
    phone: '+1 403-762-1550',
    priceEstimate: '$36–$40 CAD/nuit (avec élec · promo −25 % Parks Canada hiver possible)',
    includedAmenities: [
      '✅ Emplacement déneigé + électricité 15A/30A incluse',
      '✅ Blocs sanitaires & douches chaudes chauffés 24/7',
      '✅ Navette Roam Bus vers centre Banff à proximité',
      '❌ Eau aux bornes coupée en hiver (points d’eau chauffés)',
    ],
    services: ['Électricité 15/30A', 'Blocs sanitaires chauffés', 'Ouvert toute l’année'],
    summary:
      'Le seul camping du Parc National de Banff ouvert tout l’hiver avec bornes électriques — idéal si vous skiez Banff Sunshine / Lake Louise.',
    ioverlanderNotes:
      'Très populaire chez les skieurs RV de Banff. Réservez sur Parks Canada. Eau aux bornes coupée en hiver (remplissez aux points chauffés). Dormir en dehors des campings est illégal dans Banff NP.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Tunnel+Mountain+Village+II+Banff+AB',
  },

  // ================= BOZEMAN & BIG SKY =================
  {
    id: 'rv-bozeman-hotsprings',
    name: 'Bozeman Hot Springs Campground & RV Park',
    zone: 'bozeman_bigsky',
    category: 'rv_park',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 45.6305, lng: -111.1865 },
    image: '/images/real-bozeman-hotsprings.jpg',
    address: '81123 Gallatin Rd, Bozeman, MT 59718',
    phone: '+1 406-586-6492',
    priceEstimate: '~$55–$75 USD/nuit',
    includedAmenities: [
      '✅ Branchement électrique 30A/50A inclus',
      '✅ Douches chaudes & sanitaires chauffés inclus',
      '✅ Emplacement déneigé sur route US-191 vers Big Sky',
      '💳 Entrée aux 12 bassins thermaux en supplément (~$20–$25/pers)',
    ],
    services: ['Ouvert tout l’hiver', 'Électricité 30/50A', 'Douches chaudes', 'Accès bains thermaux (suppl.)'],
    summary:
      'Base stratégique numéro 1 pour skier Big Sky tout en dormant au chaud avec électricité et bains chauds sur place.',
    ioverlanderNotes:
      'Très apprécié sur Reddit & iOverlander en hiver ! Situé directement sur la route US-191 vers Big Sky (~50 min des pistes). Appelez le matin même pour savoir si l’eau/vidange est dégelée.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bozeman+Hot+Springs+Campground+Gallatin+Rd+Bozeman+MT',
    isRecommended: true,
  },
  {
    id: 'rv-bozeman-i90-rest-free',
    name: 'Aire MDT I-90 Bozeman (Exit 305) & Flying J Three Forks — GRATUIT',
    zone: 'bozeman_bigsky',
    category: 'boondocking',
    winterStatus: 'open_winter',
    pricingType: 'free',
    isFree: true,
    coords: { lat: 45.7024, lng: -111.0694 },
    image: '/images/real-rv-free-bozeman-rest.jpg',
    address: 'I-90 Exit 305 Bozeman / 10800 US-287, Three Forks, MT 59752',
    phone: '+1 406-285-3104',
    priceEstimate: 'GRATUIT ($0 · 12h max légal MDT / 1 nuit Flying J)',
    includedAmenities: [
      '✅ Stationnement nuit GRATUIT places longues RV/poids lourds',
      '✅ Toilettes chauffées ouvertes 24/7',
      '✅ Carburant, café & Wi-Fi (Flying J Three Forks à 25 min)',
      '❌ Zéro électricité / vidange — ne pas sortir chaises ni auvent',
    ],
    services: ['Alternative gratuite Bozeman', 'Légal 12h max (aire MDT)', 'Déneigé I-90'],
    summary:
      'Option gratuite de transit à Bozeman quand le Walmart N 7th Ave refuse les RV : l’aire I-90 Exit 305 tolère 12h d’arrêt légal (sans camper dehors), et Flying J Three Forks offre une nuit complète calme.',
    ioverlanderNotes:
      'Reddit / iOverlander MT : le Walmart Bozeman affiche « No Overnight Parking » et déneige la nuit ; le centre-ville verbalise. Utilisez plutôt l’aire I-90 (12h max) ou Three Forks (25 min ouest).',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Flying+J+Travel+Center+Three+Forks+MT',
    isRecommended: true,
  },
  {
    id: 'rv-bozeman-koa',
    name: 'Bozeman Campground (ex-KOA Gallatin Rd)',
    zone: 'bozeman_bigsky',
    category: 'dump_station',
    winterStatus: 'call_ahead',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 45.6414, lng: -111.1578 },
    image: '/images/real-bozeman-camp.jpg',
    address: '133 Lower Rainbow Rd, Bozeman, MT 59718',
    phone: '+1 406-587-3030',
    priceEstimate: '~$55–$70 USD/nuit · Vidange clients uniquement',
    includedAmenities: [
      '✅ Branchement électrique 30A/50A inclus si nuit sur place',
      '✅ Vidange eaux usées selon météo (réservée aux campeurs)',
      '❌ Eau potable extérieure parfois coupée en grand froid',
    ],
    services: ['Ouvert toute l’année', 'Électricité hiver', 'Vidange selon gel (clients)'],
    summary:
      'Autre option ouverte toute l’année sur Gallatin Rd, au sud-ouest de Bozeman. L’une des très rares vidanges parfois accessibles en hiver.',
    ioverlanderNotes:
      'ATTENTION iOverlander : appelez IMPÉRATIVEMENT le +1 406-587-3030 avant d’y aller. En hiver, l’accès vidange est généralement réservé aux campeurs enregistrés et dépend des températures.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Bozeman+Campground+Lower+Rainbow+Rd+Bozeman+MT',
  },
  {
    id: 'rv-owenhouse-propane',
    name: 'Owenhouse Ace Hardware West (Propane Vrac)',
    zone: 'bozeman_bigsky',
    category: 'propane',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 45.6725, lng: -111.1021 },
    image: '/images/real-rv-propane-1.jpg',
    address: '8695 Huffine Ln, Bozeman, MT 59718',
    phone: '+1 406-551-7100',
    priceEstimate: 'Au gallon (~$3.50–$4.20/gal · sans taxe MT)',
    includedAmenities: [
      '✅ Remplissage direct réservoir ASME du MH-A au gallon réel',
      '✅ Grand parking accès facile sur la route US-191',
      '✅ 0 % taxe de vente (Montana)',
    ],
    services: ['Station propane parking facile RV', 'Sonnette d’appel service', 'Ouvert hiver'],
    summary:
      'Le meilleur plan local Bozeman pour recharger le réservoir de propane fixe (ASME) du MH-A sans décrocher quoi que ce soit.',
    ioverlanderNotes:
      'Grand parking sur Huffine Lane sur la route vers Big Sky. Beaucoup moins cher que les échanges de bouteilles et remplit à 100 %.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Owenhouse+Ace+Hardware+8695+Huffine+Ln+Bozeman+MT',
    isRecommended: true,
  },
  {
    id: 'rv-ace-bigsky-propane',
    name: 'Ace Hardware Big Sky (Propane)',
    zone: 'bozeman_bigsky',
    category: 'propane',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 45.2618, lng: -111.3095 },
    image: '/images/real-rv-propane-5.jpg',
    address: '47995 Gallatin Rd, Big Sky, MT 59716',
    phone: '+1 406-995-4040',
    priceEstimate: 'Au gallon (dépannage station)',
    includedAmenities: [
      '✅ Remplissage propane directement à Big Sky Meadow',
      '✅ Antigel plomberie & équipements hiver en boutique',
      '❌ Fermeture tôt le soir (~17h–18h)',
    ],
    services: ['Propane RV & camping-car', 'Quincaillerie / antigel'],
    summary:
      'Point de secours utile directement à Big Sky Meadow pour recharger en propane si la jauge approche 1/4.',
    ioverlanderNotes:
      'Vérifiez les horaires d’hiver (souvent fermé le dimanche ou ferme à 17h–18h).',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Ace+Hardware+Big+Sky+Gallatin+Rd+MT',
  },
  {
    id: 'rv-warn-bigsky',
    name: 'ALERTE : Big Sky Resort & Gallatin Canyon (US-191)',
    zone: 'bozeman_bigsky',
    category: 'warning_no_camp',
    winterStatus: 'closed_winter',
    pricingType: 'warning',
    isFree: false,
    coords: { lat: 45.2845, lng: -111.396 },
    image: '/images/real-warn-bigsky.jpg',
    address: 'Mountain Village & Corridor US-191, Big Sky, MT',
    priceEstimate: 'Amende / Évacuation',
    includedAmenities: [
      '✅ Parking JOUR gratuit aux parkings périphériques (Free Lots) + navette',
      '❌ NUIT STRICTEMENT INTERDITE (patrouilles dès 22h & chasse-neige)',
    ],
    services: ['Parking JOUR uniquement', 'Aucune vidange locale'],
    summary:
      'Nuit STRICTEMENT INTERDITE sur tous les parkings de Big Sky Resort et dans la quasi-totalité du Gallatin Canyon (protection rivière).',
    ioverlanderNotes:
      'Consensus Reddit / iOverlander : la sécurité de Big Sky patrouille dès 22h et les aires forestières (Moose Creek, Greek Creek) sont barrées en hiver. Ne prenez pas de risque avec un MH-A de 9 m.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Big+Sky+Mountain+Village+Parking+MT',
  },

  // ================= DRIGGS / GRAND TARGHEE =================
  {
    id: 'rv-targhee-lot2',
    name: 'Grand Targhee Resort — Lot 2 (Nuit Officielle RV au Pied des Pistes)',
    zone: 'driggs_targhee',
    category: 'overnight_lot',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 43.7897, lng: -110.9615 },
    image: '/images/resort-targhee-2.jpg',
    address: '3300 Ski Hill Rd, Alta, WY 83414 (via Driggs, ID)',
    phone: '+1 307-353-2300',
    priceEstimate: '$43.20 USD/nuit en ligne ($48 guichet · 1 à 5 nuits)',
    quietHours: '22h00 – 07h00 (générateur interdit)',
    maxNights: 5,
    requiresOwnChains: true,
    verified: { source: 'Grand Targhee Winter Camping', verifiedAt: '2026-12', status: 'verified' },
    includedAmenities: [
      '✅ Place déneigée à 200 m des remontées (1 à 5 nuits, arrivée > 16h, départ 11h)',
      '✅ Toilettes Rendezvous Lodge de 7h à 19h UNIQUEMENT',
      '⛓️ Chaînes OBLIGATOIRES (« must have own snow chains »)',
      '🔇 Générateur INTERDIT de 22h à 7h · ni douche, ni eau, ni électricité',
    ],
    services: ['Nuit RV hiver autorisée', '1 à 5 nuits', 'Chaînes obligatoires', 'À 200 m des pistes'],
    summary:
      'Seule station des 4 coups de cœur autorisant la nuit RV au pied des pistes (1 à 5 nuits). Réservez en ligne ($43.20 vs $48 au guichet).',
    ioverlanderNotes:
      'Réservez sur grandtarghee.com (pas de modif < 24h, sinon -$25 frais). Faites tourner le générateur entre 16h et 22h (interdit 22h–7h). Douches possibles via pool pass du resort.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Grand+Targhee+Resort+Lot+2+Alta+WY',
    isRecommended: true,
  },
  {
    id: 'rv-teton-valley-resort',
    name: 'Teton Valley Resort (Victor, ID)',
    zone: 'driggs_targhee',
    category: 'rv_park',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 43.5975, lng: -111.1142 },
    image: '/images/real-teton-valley-rv.jpg',
    address: '1208 ID-31, Victor, ID 83455',
    phone: '+1 208-787-2647',
    priceEstimate: '~$65–$90 USD/nuit',
    includedAmenities: [
      '✅ Électricité 30A/50A + déneigement emplacement inclus',
      '✅ Blocs sanitaires & douches chaudes chauffés inclus',
      '✅ Wi-Fi du resort inclus',
      '⚠️ Eau/égout aux bornes soumis aux températures hivernales',
    ],
    services: ['Ouvert toute l’année', 'Électricité 30/50A', 'Blocs sanitaires chauffés', 'Piscine/spa selon saison'],
    summary:
      'Excellente base confortable côté Idaho (à 25 min de Targhee et de l’autre côté du col vers Jackson Hole).',
    ioverlanderNotes:
      'Une partie des emplacements reste ouverte en hiver. Appelez avant pour confirmer si les raccordements eau/égout sont ouverts ou si seul le 30/50A fonctionne pendant votre vague de froid.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Teton+Valley+Resort+Victor+ID',
  },
  {
    id: 'rv-flying-j-idaho-falls-free',
    name: 'Flying J Travel Center #1043 (Idaho Falls) — Nuit RV GRATUITE',
    zone: 'driggs_targhee',
    category: 'boondocking',
    winterStatus: 'open_winter',
    pricingType: 'free',
    isFree: true,
    coords: { lat: 43.4706, lng: -112.0679 },
    image: '/images/real-rv-free-idaho-falls.jpg',
    address: '6485 W Overland Dr, Idaho Falls, ID 83402',
    phone: '+1 208-522-4149',
    priceEstimate: 'GRATUIT ($0 · côté auto/RV, 1 nuit transit)',
    includedAmenities: [
      '✅ Stationnement nuit GRATUIT (côté autos/RV loin des poids lourds)',
      '✅ Toilettes ouvertes 24h/24 & restauration sur place',
      '✅ Plein carburant à prix I-15 beaucoup plus bas qu’à Jackson',
      '❌ Sans branchement · douches chaudes payantes (~$15 USD)',
    ],
    services: ['Nuit gratuite I-15/US-20', 'Carburant 24/7', 'Liaison Targhee / Utah'],
    summary:
      'Alternative 100 % gratuite quand vous redescendez de Grand Targhee / Jackson vers l’Utah ou si toutes les routes de Teton Valley sont bloquées par la tempête.',
    ioverlanderNotes:
      'iOverlander : restez du côté voiture/RV pour éviter le bruit des camions frigorifiques. Juste à 2 min du Snake River RV Park (utile le lendemain matin pour la vidange !).',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Flying+J+6485+W+Overland+Dr+Idaho+Falls+ID',
  },
  {
    id: 'rv-tractor-supply-driggs',
    name: 'Tractor Supply Co. Driggs (Propane)',
    zone: 'driggs_targhee',
    category: 'propane',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 43.7365, lng: -111.1118 },
    image: '/images/real-rv-propane-2.jpg',
    address: '1155 N Hwy 33, Driggs, ID 83422',
    phone: '+1 208-354-2009',
    priceEstimate: 'Au gallon (~$3.50/gal)',
    includedAmenities: [
      '✅ Remplissage propane réservoir RV sur place',
      '✅ Grand parking facile d’accès pour un 9 m',
      '✅ Rayons gants travail, antigel & chaînes si besoin',
    ],
    services: ['Propane RV', 'Grand parking accès facile', 'Chaînes/accessoires'],
    summary:
      'Arrêt rapide et fiable sur la Hwy 33 au nord de Driggs pour faire le plein de propane avant de monter dormir à Grand Targhee.',
    ioverlanderNotes:
      'Déneigez bien la trappe propane avant d’arriver si vous venez de passer une nuit sous la tempête.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Tractor+Supply+Driggs+Idaho',
  },
  {
    id: 'rv-warn-teton-dumps',
    name: 'ALERTE VIDANGES & BOONDOCKING : Teton Valley / Driggs Hiver',
    zone: 'driggs_targhee',
    category: 'warning_no_camp',
    winterStatus: 'closed_winter',
    pricingType: 'warning',
    isFree: false,
    coords: { lat: 43.7232, lng: -111.1109 },
    image: '/images/real-warn-teton-dumps.jpg',
    address: 'Teton Valley (ID) & Jackson Hole (WY)',
    priceEstimate: 'Fermé d’octobre à mai',
    includedAmenities: [
      '❌ Bornes de vidange publiques & parcs fermées contre le gel',
      '❌ Routes forestières de canyons (Darby, Teton Canyon) barrées l’hiver',
      '❌ Stationnement nuit interdit dans les rues de Driggs & Victor (déneigement)',
    ],
    services: ['Bornes publiques fermées hiver', 'Tuyaux purgés contre le gel'],
    summary:
      'Quasi toutes les bornes de vidange publiques autour de Driggs, Grand Teton NP (Colter Bay, Gros Ventre) et Jackson sont FERMÉES en février.',
    ioverlanderNotes:
      'Planifiez vos vidanges à Bozeman avant d’entrer dans les Tetons, ou à Idaho Falls en descendant vers l’Utah. Économisez l’eau de la douche au profit des douches de Targhee/Fireside !',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Driggs+Idaho',
  },

  // ================= JACKSON HOLE =================
  {
    id: 'rv-fireside-jackson',
    name: 'Fireside Resort (Wilson / Teton Village)',
    zone: 'jackson',
    category: 'rv_park',
    winterStatus: 'call_ahead',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 43.5162, lng: -110.8634 },
    image: '/images/real-fireside-rv.jpg',
    address: '2780 N Moose Wilson Rd, Wilson, WY 83014',
    phone: '+1 307-733-1177',
    priceEstimate: '~$75–$105 USD/nuit (📞 À CONFIRMER Hiver)',
    verified: { source: 'The Dyrt / Campendium', verifiedAt: '2026-12', status: 'call' },
    includedAmenities: [
      '⚠️ Ouverture hivernale à confirmer par tél. (The Dyrt indique 1er mai–15 oct.)',
      '✅ Selon avis hiver : électricité 30A/50A + sanitaires/douches chauffés du lodge',
      '✅ Plan B sûr : Grand Targhee Lot 2 (jusqu’à 5 nuits, $43.20) ou Victor / Idaho Falls',
      '❌ Eau/égout emplacements & vidange FERMÉS l’hiver',
    ],
    services: ['Appeler AVANT de réserver', 'Électricité 30/50A (si ouvert)', 'À 8 min des pistes'],
    summary:
      'ATTENTION À CONFIRMER : The Dyrt liste une saison du 1er mai au 15 oct., alors que d’autres avis citent des places hiver avec élec. Appelez le +1 307-733-1177 dès maintenant !',
    ioverlanderNotes:
      'IMPORTANT : D’octobre à avril, eau et égout aux emplacements sont COUPÉS et la station de vidange du camping est FERMÉE. Vous avez le 30/50A pour chauffer à l’électrique et les superbes douches chauffées du lodge.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Fireside+Resort+Jackson+Hole+Wilson+WY',
    isRecommended: true,
  },
  {
    id: 'rv-alpine-greys-river-free',
    name: 'Corridor Alpine WY & Greys River — Option Nuit RV GRATUITE hors Jackson',
    zone: 'jackson',
    category: 'boondocking',
    winterStatus: 'open_winter',
    pricingType: 'free',
    isFree: true,
    coords: { lat: 43.1652, lng: -111.0119 },
    image: '/images/real-rv-free-alpine-wy.jpg',
    address: 'US-89 / Secteur Greys River Rd, Alpine, WY 83128 (~45 min sud Jackson)',
    phone: '+1 307-885-3151',
    priceEstimate: 'GRATUIT ($0 · aires déneigées autorisées hors ville)',
    includedAmenities: [
      '✅ Stationnement nuit autonome GRATUIT hors municipalité de Jackson',
      '✅ Sur la route directe vers le contournement RV Safe d’Alpine',
      '❌ Zéro service (ni élec, ni eau, ni toilettes sur les aires)',
      '⚠️ Ne jamais empiéter sur les aires de demi-tour des chasse-neige',
    ],
    services: ['Alternative gratuite sans amende', 'Hors interdictions Jackson', 'Check iOverlander'],
    summary:
      'Cité par Reddit & iOverlander comme le seul repli gratuit près de Jackson quand Fireside Resort est complet ou trop cher (~45 min via la vallée de la Snake River).',
    ioverlanderNotes:
      'Restez exclusivement sur les zones dures/asphaltées déneigées signalées comme ouvertes en hiver sur iOverlander ; ne vous engagez jamais dans la neige profonde sur Greys River Rd avec le MH-A 2RM.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Alpine+Wyoming+US-89+Snake+River+Canyon',
  },
  {
    id: 'rv-stilson-lot',
    name: 'Stilson Lot — Parking Jour GRATUIT RV & Bus START',
    zone: 'jackson',
    category: 'overnight_lot',
    winterStatus: 'open_winter',
    pricingType: 'free',
    isFree: true,
    coords: { lat: 43.4959, lng: -110.8722 },
    image: '/images/real-rv-bus-stilson.jpg',
    address: 'Angle Hwy 22 & Moose-Wilson Rd (WY-390), Wilson, WY',
    phone: '+1 307-733-4521',
    priceEstimate: 'GRATUIT ($0 JOUR uniquement)',
    includedAmenities: [
      '✅ Parking JOUR 100 % GRATUIT grand gabarit MH-A (économie vs Teton Village)',
      '✅ Bus START Stilson ↔ Teton Village GRATUIT (Jackson ↔ Village = $3)',
      '⚠️ Nouvelle gare routière chauffée annoncée pour janv. 2027 (à vérifier sur place)',
      '❌ Nuit STRICTEMENT INTERDITE',
    ],
    services: ['Parking jour grand gabarit', 'Hall chauffé + toilettes', 'Bus START gratuit toutes les 10–15 min'],
    summary:
      'Le point stratégique pour skier Jackson Hole sans payer $35+ de parking à Teton Village et sans manœuvrer le MH-A dans le village.',
    ioverlanderNotes:
      'Arrivez avant 8h15 les jours de poudreuse. NUIT STRICTEMENT INTERDITE : ne tentez pas d’y dormir.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Stilson+Parking+Lot+Wilson+WY',
    isRecommended: true,
  },
  {
    id: 'rv-warn-jackson',
    name: 'ALERTE : Ville de Jackson & Grand Teton NP',
    zone: 'jackson',
    category: 'warning_no_camp',
    winterStatus: 'closed_winter',
    pricingType: 'warning',
    isFree: false,
    coords: { lat: 43.4799, lng: -110.7624 },
    image: '/images/spot-jackson-town.jpg',
    address: 'Jackson Town Square, Millward Garage, Albertsons, GTNP',
    priceEstimate: 'Amende / Fourrière immédiate',
    includedAmenities: [
      '❌ Zéro nuit légale gratuite dans Jackson ou Grand Teton NP',
      '❌ Aucun Walmart à Jackson · parking à étages Millward interdit aux 9 m (hauteur)',
    ],
    services: ['Aucun Walmart à Jackson', 'Zéro boondocking hiver'],
    summary:
      'Dormir en véhicule dans les rues de Jackson, sur les parkings de supermarchés ou dans Grand Teton NP est illégal et très verbalisé.',
    ioverlanderNotes:
      'Sur Reddit, certains vans discrets tentent le parking à étages de Millward — IMPOSSIBLE avec notre MH-A de 9 m (hauteur max). Dormez à Fireside Resort ou côté Alpine/Victor.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Jackson+Town+Square+WY',
  },
  {
    id: 'rv-suburban-propane-jackson',
    name: 'Suburban Propane / Fall River Propane (Secteur Jackson / Etna)',
    zone: 'jackson',
    category: 'propane',
    winterStatus: 'call_ahead',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 43.4573, lng: -110.785 },
    image: '/images/real-rv-propane-3.jpg',
    address: 'S Hwy 89, Jackson, WY / Etna, WY',
    phone: '+1 307-733-5396',
    priceEstimate: 'Au gallon',
    includedAmenities: [
      '✅ Gaz propane pour réservoir fixe (appeler avant impérativement)',
      '❌ Plusieurs quincailleries locales refusent les RV intégrés',
    ],
    services: ['Propane (appeler pour réservoir intégré ASME)'],
    summary:
      'Attention : plusieurs loueurs d’outils de Jackson refusent de remplir les réservoirs intégrés des camping-cars. Appelez avant !',
    ioverlanderNotes:
      'Conseil iOverlander : faites le plein de propane AVANT d’entrer à Jackson (à Driggs Tractor Supply ou ensuite à Idaho Falls / Afton).',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Suburban+Propane+Jackson+WY',
  },

  // ================= CORRIDOR I-15 / SNOWBASIN =================
  {
    id: 'rv-flying-j-ogden-free',
    name: 'Flying J Travel Center #744 (Ogden / Snowbasin) — Nuit RV GRATUITE',
    zone: 'en_route',
    category: 'boondocking',
    winterStatus: 'open_winter',
    pricingType: 'free',
    isFree: true,
    coords: { lat: 41.2292, lng: -112.0082 },
    image: '/images/real-rv-free-ogden-snowbasin.jpg',
    address: '1172 W 21st St, Ogden, UT 84401 (à 25 min de Snowbasin)',
    phone: '+1 801-393-3330',
    priceEstimate: 'GRATUIT ($0 · côté auto/RV, 1 nuit)',
    includedAmenities: [
      '✅ Nuit GRATUITE tolérée côté autos/RV (1 nuit transit/ski)',
      '✅ Carburant, café & toilettes 24h/24',
      '✅ À 25 min du grand parking jour GRATUIT de Snowbasin Resort',
      '❌ Sans branchement électrique · douches payantes en suppl.',
    ],
    services: ['Base gratuite Snowbasin', 'Parking grand gabarit', 'Accès direct I-15'],
    summary:
      'Le combiné parfait pour économiser à 100 % sur Snowbasin : dormez gratuitement ici (ou à Pony Express si besoin de douche/élec) et garez le MH-A gratuitement au Canyon Rim Lot de Snowbasin.',
    ioverlanderNotes:
      'Snowbasin interdit formellement de dormir sur ses parkings la nuit (patrouilles). Ogden Flying J est à 25 min en plaine sur l’I-15.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Flying+J+1172+W+21st+St+Ogden+UT',
    isRecommended: true,
  },
  {
    id: 'rv-snake-river-idaho-falls',
    name: 'Snake River RV Park & Dump Station (Idaho Falls)',
    zone: 'en_route',
    category: 'dump_station',
    winterStatus: 'call_ahead',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 43.4673, lng: -112.0672 },
    image: '/images/real-snake-river-rv.jpg',
    address: '1440 Lindsay Blvd, Idaho Falls, ID 83402',
    phone: '+1 208-523-3362',
    priceEstimate: '~$15–$20 USD vidange · ~$50 nuit',
    includedAmenities: [
      '✅ Station vidange eaux grises & noires accessible en hiver (appeler avant)',
      '✅ Eau potable (selon dégel)',
      '💳 Emplacement nuit avec électricité en option (~$50 USD)',
    ],
    services: ['Dump station théoriquement ouverte année', 'Juste à la sortie I-15 / US-20', 'Accès facile 30 ft'],
    summary:
      'Votre meilleur point de vidange stratégique entre les Tetons et l’Utah (plus bas en altitude, donc moins glacial qu’à Jackson/Driggs).',
    ioverlanderNotes:
      'Appelez IMPÉRATIVEMENT le +1 208-523-3362 la veille ou le matin même pour confirmer que la borne n’est pas gelée ce jour-là.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Snake+River+RV+Park+Idaho+Falls+ID',
    isRecommended: true,
  },
  {
    id: 'rv-lava-hot-springs',
    name: 'Lava Hot Springs RV / KOA (Étape Thermale I-15)',
    zone: 'en_route',
    category: 'rv_park',
    winterStatus: 'call_ahead',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 42.6194, lng: -112.0124 },
    image: '/images/real-rv-lava.jpg',
    address: 'Lava Hot Springs, ID 83246',
    phone: '+1 208-776-5500',
    priceEstimate: '~$45–$60 USD/nuit',
    includedAmenities: [
      '✅ Branchement électrique 30A/50A',
      '✅ À pied des bains thermaux naturels (entrée ~$10–$14 USD)',
      '💳 Vidange / eau selon températures du matin',
    ],
    services: ['Proche bassins thermaux naturels', 'Étape sur la route Jackson → SLC'],
    summary:
      'Petite station thermale rétro sur la route entre Jackson Hole et Salt Lake City : parfait pour couper la route et se baigner dans une eau à 40°C sous les étoiles.',
    ioverlanderNotes:
      'Plusieurs terrains RV autour du village : appelez avant pour connaître les places déneigées en février.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Lava+Hot+Springs+Idaho',
  },
  {
    id: 'rv-flying-j-dillon',
    name: 'Town Pump / Pilot Flying J Corridor I-15 (Great Falls / Dillon) — GRATUIT',
    zone: 'en_route',
    category: 'boondocking',
    winterStatus: 'open_winter',
    pricingType: 'free',
    isFree: true,
    coords: { lat: 45.2185, lng: -112.6335 },
    image: '/images/real-rv-flying-j.jpg',
    address: 'Le long de l’Interstate 15 (Great Falls / Dillon, MT)',
    phone: '+1 406-683-6412',
    priceEstimate: 'GRATUIT ($0 · toléré 1 nuit transit, demander au comptoir)',
    includedAmenities: [
      '✅ Parking nuit GRATUIT (voies auto/RV, demander au manager)',
      '✅ Carburant 24/7, toilettes propres & boutique',
      '❌ Douches payantes (~$15 USD) · bornes vidanges cadenassées contre le gel',
    ],
    services: ['Carburant 24/7 voies RV', 'Douches payantes (~$15)', 'Café & snack', 'Vidanges souvent fermées l’hiver'],
    summary:
      'Halte de transit gratuite idéale pour couper les longues étapes de liaison sur l’I-15 entre Calgary, Bozeman et l’Utah.',
    ioverlanderNotes:
      'Garez-vous loin des camions frigo (bruit !) et demandez courtoisement l’autorisation au manager. Ne comptez pas sur les vidanges extérieures au Montana en février.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Town+Pump+Dillon+Montana+I-15',
    isRecommended: true,
  },

  // ================= SALT LAKE CITY / ALTA / SNOWBIRD =================
  {
    id: 'rv-mountain-shadows-draper',
    name: 'Mountain Shadows RV Park (Draper — Base Alta/Snowbird)',
    zone: 'slc_cottonwoods',
    category: 'rv_park',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 40.5142, lng: -111.8891 },
    image: '/images/real-mtn-shadows-rv.jpg',
    address: '13275 S Minuteman Dr, Draper, UT 84020',
    phone: '+1 801-571-4024',
    priceEstimate: '~$55–$75 USD/nuit',
    includedAmenities: [
      '✅ Full Hookups : électricité 30/50A + égout/vidange inclus (eau selon gel)',
      '✅ Douches chaudes, toilettes & laverie chauffées incluses',
      '✅ À 15–20 min du départ du bus ski UTA 994',
      '✅ Wi-Fi du parc inclus',
    ],
    services: ['Ouvert toute l’année', 'Full Hookups (élec/eau/égout)', 'Douches & laverie chauffées', 'Vidange clients'],
    summary:
      'LE camp de base plébiscité par Reddit pour les skieurs d’Alta & Snowbird en camping-car : à 15–20 min du départ du bus UTA 994 !',
    ioverlanderNotes:
      'Réservez quelques semaines à l’avance pour février. Demandez à l’arrivée si les robinets d’eau extérieurs nécessitent un tuyau chauffant ou s’il vaut mieux remplir le réservoir puis débrancher.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Mountain+Shadows+RV+Park+Draper+UT',
    isRecommended: true,
  },
  {
    id: 'rv-cabelas-lehi-free',
    name: "Cabela's Lehi — Nuit RV GRATUITE (Alternative Gratuite Alta/Snowbird)",
    zone: 'slc_cottonwoods',
    category: 'boondocking',
    winterStatus: 'call_ahead',
    pricingType: 'free',
    isFree: true,
    coords: { lat: 40.4316, lng: -111.8944 },
    image: '/images/real-rv-free-cabelas-lehi.jpg',
    address: "2502 W Cabela's Blvd, Lehi, UT 84043",
    phone: '+1 801-766-2500',
    priceEstimate: 'GRATUIT ($0 · avis contradictoires : appeler !)',
    verified: { source: 'ParkAdvisor / Good Sam', verifiedAt: '2026-12', status: 'call' },
    includedAmenities: [
      '⚠️ Avis contradictoires : panneau « No overnight camping » signalé (derniers retours 2023)',
      '💳 Station de vidange payante présente sur le parking nord',
      '✅ À 20 min du parking gratuit Historic Sandy (Bus UTA 994)',
      '📞 Appelez OBLIGATOIREMENT le +1 801-766-2500 (sinon Mountain Shadows RV)',
    ],
    services: ['Alternative gratuite Cottonwoods', 'Zones RV dédiées', 'Appeler manager avant'],
    summary:
      'LE bon plan gratuit vérifié sur iOverlander/Reddit dans la vallée sud de Salt Lake (car les nuits en rue/Walmart à Sandy/Draper sont verbalisées).',
    ioverlanderNotes:
      'Appelez le magasin avant (+1 801-766-2500) pour vérifier qu’aucun déneigement municipal n’interdit la nuit ce soir-là. Garez-vous dans les emplacements RV éloignés de l’entrée et ne laissez rien dehors.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Cabelas+2502+W+Cabelas+Blvd+Lehi+UT',
    isRecommended: true,
  },
  {
    id: 'rv-pony-express-slc',
    name: 'Pony Express RV Resort (North Salt Lake)',
    zone: 'slc_cottonwoods',
    category: 'rv_park',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 40.8406, lng: -111.9303 },
    image: '/images/real-pony-express-rv.jpg',
    address: '1012 Recreation Way, North Salt Lake, UT 84054',
    phone: '+1 801-355-1550',
    priceEstimate: '~$65–$85 USD/nuit',
    includedAmenities: [
      '✅ Full Hookups (élec 30/50A + égout/eau hors gel) sur sites bitumés',
      '✅ Blocs sanitaires chauffés, douches & laverie inclus',
      '✅ Emplacement central idéal entre Alta (35 min) et Snowbasin (40 min)',
    ],
    services: ['Ouvert toute l’année', 'Sites bitumés full-hookup', 'Blocs sanitaires & laverie', 'Pratique vers Snowbasin & I-15'],
    summary:
      'Grand RV Resort urbain très propre et bien déneigé au nord de Salt Lake City — parfait si Mountain Shadows est complet ou pour la nuit avant Snowbasin.',
    ioverlanderNotes:
      'À 30–35 min de Sandy / 9400 S Park & Ride pour Alta/Snowbird, et 40 min de Snowbasin.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Pony+Express+RV+Resort+North+Salt+Lake+UT',
  },
  {
    id: 'rv-uta-9400s-parkride',
    name: 'UTA Park & Ride 9400 S / Historic Sandy — Parking JOUR GRATUIT (Bus 994)',
    zone: 'slc_cottonwoods',
    category: 'overnight_lot',
    winterStatus: 'open_winter',
    pricingType: 'free',
    isFree: true,
    coords: { lat: 40.5806, lng: -111.8559 },
    image: '/images/real-rv-bus-uta.jpg',
    address: '9400 S Highland Dr / Historic Sandy Station, Sandy, UT',
    phone: '+1 801-743-3882',
    priceEstimate: 'Parking JOUR GRATUIT · Bus $5/trajet/pers. (NON inclus MC)',
    includedAmenities: [
      '✅ Stationnement journée 100 % GRATUIT pour le MH-A de 9 m',
      '✅ Bus UTA 994 + nouvelles lignes CS1 & CS2 (2026-27) vers Snowbird & Alta',
      '💳 $5 par aller simple / pers. ($100 pour 5 sur 2j) — gratuit Ikon/local uniquement, PAS MC',
      '❌ Nuit STRICTEMENT INTERDITE sur le Park & Ride',
    ],
    services: ['Départ Bus UTA Route 994', 'Accès direct Snowbird & Alta', 'Évite loi traction SR-210'],
    summary:
      'Laissez le camping-car ici le matin et montez dans le bus UTA 994 pour skier Alta & Snowbird sans chaînes ni stress sur la route du canyon !',
    ioverlanderNotes:
      'Astuce Reddit : garez le gros MH-A à Historic Sandy Station (tout début de ligne, places plus larges, sûr d’être assis) ou au 9400 S Park & Ride avant 7h30. Zéro nuit autorisée ici.',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Historic+Sandy+UTA+Station+Sandy+UT',
    isRecommended: true,
  },
  {
    id: 'rv-pilot-slc-propane',
    name: 'Pilot / Flying J Salt Lake City (Propane 24/7 & Essence RV)',
    zone: 'slc_cottonwoods',
    category: 'propane',
    winterStatus: 'open_winter',
    pricingType: 'paid',
    isFree: false,
    coords: { lat: 40.7254, lng: -111.9171 },
    image: '/images/real-rv-propane-4.jpg',
    address: '2025 S 900 W, Salt Lake City, UT 84119',
    phone: '+1 801-972-5023',
    priceEstimate: 'Au gallon · Parking transit toléré (appeler)',
    includedAmenities: [
      '✅ Propane en vrac pour réservoir fixe ASME 24h/24',
      '✅ Voies carburant larges pour camping-car 9 m',
      '❌ Douches payantes (~$15 USD) · vidange parfois fermée la nuit selon gel',
    ],
    services: ['Propane réservoir intégré RV 24/7', 'Voies larges RV', 'Balances & carburant'],
    summary:
      'Station géante avec grandes voies faciles pour le MH-A de 9 m : idéale pour faire le plein complet de propane et d’essence avant la remontée I-15.',
    ioverlanderNotes:
      'Appelez si vous souhaitez vérifier le statut de la borne de vidange (souvent coupée s’il gèle fort la nuit).',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Flying+J+2025+S+900+W+Salt+Lake+City+UT',
  },
  {
    id: 'rv-warn-lcc',
    name: 'ALERTE : Little Cottonwood Canyon (SR-210 / Alta & Snowbird)',
    zone: 'slc_cottonwoods',
    category: 'warning_no_camp',
    winterStatus: 'closed_winter',
    pricingType: 'warning',
    isFree: false,
    coords: { lat: 40.5735, lng: -111.7475 },
    image: '/images/real-warn-lcc.jpg',
    address: 'SR-210 Little Cottonwood Canyon Rd, UT',
    phone: '+1 801-965-4000',
    priceEstimate: 'Loi Traction stricte / Nuit interdite',
    includedAmenities: [
      '❌ Camping/nuit interdits sur toute la route et tous les parkings d’Alta & Snowbird',
      '❌ Contrôle UDOT Traction Law : camping-car 2RM refoulé sans chaînes',
    ],
    services: ['Nuit interdite', 'Chaînes/pneus hiver obligatoires (UDOT)', 'Fermetures avalanches fréquentes'],
    summary:
      'Ne montez JAMAIS dormir en camping-car dans Little Cottonwood Canyon et évitez de conduire le MH-A sur la SR-210 les jours de neige.',
    ioverlanderNotes:
      'Contrôle de police en bas du canyon (« Traction Law ») : les camping-cars sans chaînes ou équipement conforme sont refoulés sur-le-champ. Prenez le bus UTA 994 !',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Little+Cottonwood+Canyon+Park+and+Ride+UT',
  },
];
