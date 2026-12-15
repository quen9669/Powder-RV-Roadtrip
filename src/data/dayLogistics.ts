import { PLACES } from './places';
import { RESORTS } from './resorts';
import { RV_SPOTS } from './rvSpots';
import type { DayLogisticsInfo, DayRouteSight, DayWildlifeSpot, ItineraryDay } from '../types';

function placeUrl(id: string): string | undefined {
  return PLACES.find((p) => p.id === id)?.googleMapsUrl;
}

function rvUrl(id: string): string | undefined {
  return RV_SPOTS.find((r) => r.id === id)?.googleMapsUrl;
}

function getDaySkiParking(resortId?: string): DayLogisticsInfo['daySkiParking'] {
  switch (resortId) {
    case 'big-sky':
      return {
        label: 'Big Sky Free Parking Lots (ou Navette Skyline depuis Bozeman)',
        isFree: true,
        distanceNote: 'Parking jour GRATUIT au pied de la station (ou navette depuis Bozeman)',
        shuttleNote: 'En cas de neige sur Gallatin Canyon US-191, préférez la Skyline Bus.',
        googleMapsUrl: RESORTS.find((r) => r.id === 'big-sky')?.googleMapsUrl,
      };
    case 'grand-targhee':
      return {
        label: 'Grand Targhee Base Day Lots (ou RV Lot 2 à 200 m des pistes)',
        isFree: true,
        distanceNote: 'Parking JOUR GRATUIT devant les télésièges (Lot 2 nuit juste à côté : $43.20)',
        shuttleNote: 'Télésiège Dreamcatcher & Shoshone à 2 min à pied !',
        googleMapsUrl: rvUrl('rv-targhee-lot2'),
      };
    case 'jackson-hole':
      return {
        label: 'Stilson Lot GRATUIT + Navette START gratuite (15 min)',
        isFree: true,
        distanceNote: 'Parking RV GRATUIT à 12 km (interdit la nuit) · dépose directement au pied du Tram',
        shuttleNote: 'Évite les $45/jour de Teton Village (routes fréquemment saturées à 8h30).',
        googleMapsUrl: rvUrl('rv-stilson-lot'),
      };
    case 'alta':
    case 'snowbird':
      return {
        label: 'UTA Park & Ride 9400 S / Historic Sandy + Bus Ski (CS1 / CS2 / 994)',
        isFree: true,
        distanceNote: 'Parking RV GRATUIT en bas du canyon (évite $25 ven–dim à Alta & $150 amende)',
        shuttleNote: 'Bus UTA : $5/trajet/pers. (non inclus Mountain Collective) — MH-A déconseillé en montée canyon.',
        googleMapsUrl: rvUrl('rv-uta-9400s-parkride'),
      };
    case 'snowbasin':
      return {
        label: "Parking RV GRATUIT Earl's Lodge (Snowbasin Base)",
        isFree: true,
        distanceNote: 'Immense parking plat GRATUIT directement devant la télécabine Needles',
        shuttleNote: 'Sans réservation · navette parking interne gratuite si affluence.',
        googleMapsUrl: RESORTS.find((r) => r.id === 'snowbasin')?.googleMapsUrl,
      };
    case 'banff-sunshine':
    case 'lake-louise':
      return {
        label: 'Base Lots Banff/Lake Louise GRATUITS + Navette SkiBig3',
        isFree: true,
        distanceNote: 'Parkings GRATUITS en station ou navette SkiBig3 gratuite depuis Banff avec votre pass',
        shuttleNote: 'Arrivez avant 8h30 les week-ends pour les places RV longues.',
        googleMapsUrl: RESORTS.find((r) => r.id === resortId)?.googleMapsUrl,
      };
    default:
      return undefined;
  }
}

function getFreeNightAlternative(rvSpotId?: string): DayLogisticsInfo['freeNightAlt'] {
  switch (rvSpotId) {
    case 'rv-bozeman-hotsprings':
      return {
        label: 'Aire MDT I-90 Bozeman Exit 305 ou Flying J Three Forks',
        distanceNote: 'À ~15–45 km · GRATUIT ($0 · 12h max légal I-90 ou 1 nuit Flying J)',
        spotId: 'rv-bozeman-i90-rest-free',
        googleMapsUrl: rvUrl('rv-bozeman-i90-rest-free'),
      };
    case 'rv-targhee-lot2':
    case 'rv-teton-valley-resort':
      return {
        label: 'Flying J Idaho Falls (115 km) ou Corridor Alpine WY (75 km)',
        distanceNote: 'Pas de nuit RV gratuite au pied de Targhee/Victor : option $0 côté plaine ou Lot 2 à $43.20 sur les pistes',
        spotId: 'rv-flying-j-idaho-falls-free',
        googleMapsUrl: rvUrl('rv-flying-j-idaho-falls-free'),
      };
    case 'rv-fireside-jackson':
      return {
        label: 'Corridor Alpine WY & Greys River (hors Jackson/Parcs)',
        distanceNote: 'À ~58 km au sud par US-89 · GRATUIT ($0 · nuit strictement interdite à Jackson/Teton NP)',
        spotId: 'rv-alpine-greys-river-free',
        googleMapsUrl: rvUrl('rv-alpine-greys-river-free'),
      };
    case 'rv-mountain-shadows-draper':
      return {
        label: "Cabela's Lehi (Alternative Gratuite à 12 min de Draper)",
        distanceNote: 'À ~15 km au sud sur I-15 · GRATUIT ($0 · appeler avant le matin pour confirmer)',
        spotId: 'rv-cabelas-lehi-free',
        googleMapsUrl: rvUrl('rv-cabelas-lehi-free'),
      };
    case 'rv-banff-tunnel':
      return {
        label: 'Stoney Nakoda Resort & Casino (Hwy 1, sortie Est Banff)',
        distanceNote: 'À ~58 km à l’est · GRATUIT ($0 · confirmer au +1 403-881-2830 · hors parc national)',
        spotId: 'rv-stoney-nakoda-free',
        googleMapsUrl: rvUrl('rv-stoney-nakoda-free'),
      };
    case 'rv-snake-river-idaho-falls':
      return {
        label: 'Flying J Travel Center #1043 (Idaho Falls)',
        distanceNote: 'À ~6 km · GRATUIT ($0 côté auto/RV pour la nuit, puis vidange payante à Snake River)',
        spotId: 'rv-flying-j-idaho-falls-free',
        googleMapsUrl: rvUrl('rv-flying-j-idaho-falls-free'),
      };
    case 'rv-balzac-dump':
      return {
        label: 'Flying J Balzac CrossIron (Parking transit gratuit hors vidange)',
        distanceNote: 'À 8 min du dépôt CanaDream · vidange/eau payante uniquement si besoin (~$10–$15 CAD)',
        spotId: 'rv-balzac-dump',
        googleMapsUrl: rvUrl('rv-balzac-dump'),
      };
    default:
      return undefined;
  }
}

export function getDayLogistics(day: ItineraryDay): DayLogisticsInfo {
  const rvSpot = RV_SPOTS.find((s) => s.id === day.rvSpotId);
  const nightIsFree = Boolean(rvSpot?.isFree);
  const nightBadge = nightIsFree
    ? '✅ Nuit GRATUITE ($0)'
    : `💳 Nuit Payante (${rvSpot?.priceEstimate.split('·')[0].trim() ?? 'RV Park'})`;

  const nightDistanceNote = (() => {
    if (!day.rvSpotId) return 'Spot RV étape';
    switch (day.rvSpotId) {
      case 'rv-targhee-lot2':
        return 'Directement au pied des télésièges Grand Targhee (0 min de route !)';
      case 'rv-fireside-jackson':
        return 'À ~10 min du Stilson Lot / 18 min de Jackson Hole (Wilson WY)';
      case 'rv-bozeman-hotsprings':
        return 'À Bozeman (~1h15 de Big Sky via US-191 ou navette Skyline)';
      case 'rv-teton-valley-resort':
        return 'À ~22 min du pied des pistes de Grand Targhee (Victor/Driggs ID)';
      case 'rv-mountain-shadows-draper':
        return 'À ~15 min des arrêts de bus UTA 994/CS1 pour Alta & Snowbird';
      case 'rv-cabelas-lehi-free':
        return 'À ~25 min du Park & Ride UTA Historic Sandy / 9400 S';
      case 'rv-stoney-nakoda-free':
        return 'À ~45–55 min de Banff Sunshine Village via Trans-Canada Hwy 1';
      case 'rv-banff-tunnel':
        return 'À ~15 min des navettes SkiBig3 gratuites vers Sunshine & Lake Louise';
      default:
        return rvSpot?.address ?? 'Étape routière sur le corridor I-15 / US-89';
    }
  })();

  const routeBlob = `${day.title} ${day.from} ${day.to} ${day.seeOnRoute} ${day.defaultResortId ?? ''}`.toLowerCase();

  const wildlife: DayWildlifeSpot[] = [];
  const sights: DayRouteSight[] = [];

  if (routeBlob.includes('lamar') || routeBlob.includes('yellowstone') || routeBlob.includes('gardiner')) {
    wildlife.push(
      { emoji: '🦬', species: 'Bisons sauvages', chance: '99%', where: 'Troupeaux sur la route dès Gardiner' },
      { emoji: '🐺', species: 'Loups gris', chance: '70%', where: 'Lamar Valley (aube & crépuscule aux jumelles)' },
      { emoji: '🐑', species: 'Mouflons Bighorn', chance: '75%', where: 'Falaises de Gardiner Canyon' },
      { emoji: '🦌', species: 'Wapitis (Elk)', chance: '90%', where: 'Mammoth Hot Springs (pelouses)' }
    );
    sights.push(
      {
        emoji: '🌋',
        name: 'Mammoth Hot Springs & Lamar Valley',
        note: 'Seule route ouverte en RV l’hiver dans Yellowstone (US-212)',
        googleMapsUrl: placeUrl('pl-yellowstone-lamar'),
      },
      {
        emoji: '🏛️',
        name: 'Roosevelt Arch (Gardiner)',
        note: 'Porte historique nord du 1er parc national du monde',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Roosevelt+Arch+Gardiner+MT',
      }
    );
  }

  if (routeBlob.includes('big sky') || routeBlob.includes('bozeman') || routeBlob.includes('gallatin')) {
    wildlife.push(
      { emoji: '🦌', species: 'Wapitis & Cerfs mulet', chance: '80%', where: 'Gallatin Canyon (US-191)' },
      { emoji: '🐑', species: 'Mouflons Bighorn', chance: '60%', where: 'Rochers du canyon au lever du jour' },
      { emoji: '🦅', species: 'Aigles royaux & Pygargues', chance: '50%', where: 'Le long de la rivière Gallatin' }
    );
    sights.push(
      {
        emoji: '♨️',
        name: 'Bozeman Hot Springs',
        note: '12 bassins thermaux intérieurs/extérieurs pour récupérer du ski',
        googleMapsUrl: placeUrl('pl-bozeman-hot-springs'),
      },
      {
        emoji: '🏔️',
        name: 'Gallatin River Canyon (US-191)',
        note: 'Gorges enneigées spectaculaires de « Et au milieu coule une rivière »',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Gallatin+Canyon+MT',
      }
    );
  }

  if (routeBlob.includes('targhee') || routeBlob.includes('driggs') || routeBlob.includes('west yellowstone')) {
    wildlife.push(
      { emoji: '🐻', species: 'Grizzlis & Loups (sauvés)', chance: '100%', where: 'Grizzly & Wolf Discovery Center (West Yellowstone)' },
      { emoji: '🦢', species: 'Cygnes trompettes', chance: '85%', where: 'Rivière Henrys Fork à Harriman Ranch' },
      { emoji: '🫎', species: 'Élans (Moose)', chance: '65%', where: 'Teton Canyon & buissons de Victor/Driggs' }
    );
    sights.push(
      {
        emoji: '🐻',
        name: 'Grizzly & Wolf Discovery Center',
        note: 'Passage sur la route Big Sky → Driggs (ouvert 365j/an)',
        googleMapsUrl: placeUrl('pl-grizzly-wolf-center'),
      },
      {
        emoji: '🦢',
        name: 'Harriman State Park / Mesa Falls',
        note: 'Cygnes trompettes & vue panoramique sur la chaîne des Tetons',
        googleMapsUrl: placeUrl('pl-harriman-park'),
      }
    );
  }

  if (routeBlob.includes('jackson') || routeBlob.includes('wilson') || routeBlob.includes('teton')) {
    wildlife.push(
      { emoji: '🦌', species: '7 000+ Wapitis (Elk)', chance: '100%', where: 'National Elk Refuge (traîneau ou US-89)' },
      { emoji: '🫎', species: 'Élans (Moose)', chance: '70%', where: 'Moose-Wilson Rd & saules de Gros Ventre' },
      { emoji: '🐑', species: 'Mouflons Bighorn', chance: '65%', where: 'Miller Butte / bord est Elk Refuge' }
    );
    sights.push(
      {
        emoji: '🛷',
        name: 'National Elk Refuge + Grand Teton',
        note: 'Hardes géantes de wapitis au pied des aiguilles du Grand Teton',
        googleMapsUrl: placeUrl('pl-elk-refuge'),
      },
      {
        emoji: '♨️',
        name: 'Astoria Hot Springs (fermé merc.)',
        note: 'Sources chaudes face à la Snake River (réserver créneau 2h en ligne)',
        googleMapsUrl: placeUrl('pl-astoria-hotsprings'),
      }
    );
  }

  if (
    routeBlob.includes('alta') ||
    routeBlob.includes('snowbird') ||
    routeBlob.includes('draper') ||
    routeBlob.includes('lehi') ||
    routeBlob.includes('salt lake') ||
    routeBlob.includes('snowbasin') ||
    routeBlob.includes('ogden')
  ) {
    wildlife.push(
      { emoji: '🦬', species: '500–700 Bisons + Antilopes', chance: '95%', where: 'Antelope Island State Park (I-15 / Grand Lac Salé)' },
      { emoji: '🦌', species: 'Cerfs mulet', chance: '75%', where: 'Canyon de Ogden & route de Snowbasin' }
    );
    sights.push(
      {
        emoji: '🦬',
        name: 'Antelope Island State Park',
        note: 'Bisons sur la plage du Grand Lac Salé ($15/voiture · attention au vent)',
        googleMapsUrl: placeUrl('pl-antelope-island'),
      },
      {
        emoji: '🕳️',
        name: 'Homestead Crater / Utah Capitol',
        note: 'Source géothermique à 35°C dans un cratère calcaire à Midway',
        googleMapsUrl: placeUrl('pl-homestead-crater'),
      }
    );
  }

  if (routeBlob.includes('idaho falls') || routeBlob.includes('lava') || routeBlob.includes('great falls') || routeBlob.includes('shelby') || routeBlob.includes('calgary')) {
    if (wildlife.length === 0) {
      wildlife.push(
        { emoji: '🦬', species: 'Antilopes Pronghorn & Cerfs', chance: '75%', where: 'Plaines I-15 Montana & contreforts Rockies' },
        { emoji: '🦅', species: 'Aigles royaux & Buses', chance: '65%', where: 'Cols de Monida Pass & Helena' }
      );
    }
    if (routeBlob.includes('idaho falls') || routeBlob.includes('lava')) {
      sights.push({
        emoji: '♨️',
        name: 'Lava Hot Springs World-Famous Pools',
        note: 'Bains thermaux sans odeur de soufre à 20 min de l’I-15',
        googleMapsUrl: placeUrl('pl-lava-hot-springs-pools'),
      });
    }
    if (routeBlob.includes('great falls') || routeBlob.includes('shelby') || routeBlob.includes('waterton')) {
      sights.push({
        emoji: '🏔️',
        name: 'Front des Rocheuses & Waterton / Glacier',
        note: 'Muraille calcaire des Rocheuses sur le côté ouest de l’I-15 / Hwy 2',
        googleMapsUrl: placeUrl('pl-waterton-lakes'),
      });
    }
  }

  if (routeBlob.includes('banff') || routeBlob.includes('stoney') || routeBlob.includes('lake louise')) {
    wildlife.push(
      { emoji: '🦌', species: 'Wapitis & Mouflons', chance: '80%', where: 'Bow Valley Parkway (Hwy 1A) & Tunnel Mountain' },
      { emoji: '🦊', species: 'Coyotes & Renards roux', chance: '60%', where: 'Prairies de Banff & Vermilion Lakes' }
    );
    sights.push(
      {
        emoji: '🧊',
        name: 'Johnston Canyon Icewalk / Lake Louise',
        note: 'Cascades gelées suspendues (crampons conseillés)',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Johnston+Canyon+Banff+AB',
      },
      {
        emoji: '🏔️',
        name: 'Banff Avenue & Bow Falls',
        note: 'Cœur du parc national avec vue sur Cascade Mountain',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bow+Falls+Banff+AB',
      }
    );
  }

  // Deduplicate wildlife & sights cleanly
  const uniqueWildlife: DayWildlifeSpot[] = [];
  const seenSpecies = new Set<string>();
  for (const w of wildlife) {
    if (!seenSpecies.has(w.species)) {
      seenSpecies.add(w.species);
      uniqueWildlife.push(w);
    }
  }

  const uniqueSights: DayRouteSight[] = [];
  const seenSights = new Set<string>();
  for (const s of sights) {
    if (!seenSights.has(s.name)) {
      seenSights.add(s.name);
      uniqueSights.push(s);
    }
  }

  return {
    nightIsFree,
    nightBadge,
    nightDistanceNote,
    freeNightAlt: nightIsFree ? undefined : getFreeNightAlternative(day.rvSpotId),
    daySkiParking: getDaySkiParking(day.defaultResortId),
    wildlife: uniqueWildlife.slice(0, 4),
    sights: uniqueSights.slice(0, 3),
  };
}
