import { getDayLogistics } from '../data/dayLogistics';
import { PLACES } from '../data/places';
import { RESORTS } from '../data/resorts';
import { getAlpineDetourCoords, getDayRoadCoords } from '../data/routeGeometries';
import { RV_SPOTS } from '../data/rvSpots';
import type { Coordinates, ItineraryScenario, Place, RvSpot } from '../types';

export const KML_ICON_BASE = 'https://quen9669.github.io/Powder-RV-Roadtrip/kml-icons';

export const ALL_KML_ICON_KEYS = [
  'day-1',
  'day-2',
  'day-3',
  'day-4',
  'day-5',
  'day-6',
  'day-7',
  'day-8',
  'day-9',
  'day-10',
  'day-11',
  'ski',
  'rv-free',
  'rv-day-free',
  'rv-lot-paid',
  'rv-paid',
  'dump',
  'propane',
  'alert',
  'burger',
  'beer',
  'bakery',
  'apres',
  'hotsprings',
  'grocery',
  'skishop',
  'see',
  'wildlife-bison',
  'wildlife-elk',
  'wildlife-bear',
  'wildlife-wolf',
  'wildlife-moose',
  'wildlife-swan',
  'wildlife-sheep',
  'wildlife-goat',
] as const;

export interface MapVisualMeta {
  iconKey: (typeof ALL_KML_ICON_KEYS)[number];
  emoji: string;
  hex: string;
  gpxSym: string;
}

export function getPlaceVisualMeta(place: Place): MapVisualMeta {
  if (place.category === 'avoid') {
    return { iconKey: 'alert', emoji: '⛔', hex: '#DC2626', gpxSym: 'Danger Area' };
  }

  if (place.wildlife && place.wildlife.length > 0) {
    if (place.wildlife.length > 1) {
      return { iconKey: 'wildlife-bison', emoji: '🦬', hex: '#15803D', gpxSym: 'Wildlife' };
    }
    const single = place.wildlife[0].toLowerCase();
    if (single.includes('ours') || single.includes('grizz')) {
      return { iconKey: 'wildlife-bear', emoji: '🐻', hex: '#78350F', gpxSym: 'Wildlife' };
    }
    if (single.includes('loup')) {
      return { iconKey: 'wildlife-wolf', emoji: '🐺', hex: '#334155', gpxSym: 'Wildlife' };
    }
    if (single.includes('cygne')) {
      return { iconKey: 'wildlife-swan', emoji: '🦢', hex: '#0369A1', gpxSym: 'Wildlife' };
    }
    if (single.includes('orignal') || single.includes('élan') || single.includes('moose')) {
      return { iconKey: 'wildlife-moose', emoji: '🫎', hex: '#14532D', gpxSym: 'Wildlife' };
    }
    if (single.includes('mouflon')) {
      return { iconKey: 'wildlife-sheep', emoji: '🐏', hex: '#3F6212', gpxSym: 'Wildlife' };
    }
    if (single.includes('chèvre')) {
      return { iconKey: 'wildlife-goat', emoji: '🐐', hex: '#365314', gpxSym: 'Wildlife' };
    }
    if (single.includes('bison')) {
      return { iconKey: 'wildlife-bison', emoji: '🦬', hex: '#15803D', gpxSym: 'Wildlife' };
    }
    return { iconKey: 'wildlife-elk', emoji: '🦌', hex: '#166534', gpxSym: 'Wildlife' };
  }

  switch (place.category) {
    case 'american_food':
      return { iconKey: 'burger', emoji: '🍔', hex: '#D97706', gpxSym: 'Restaurant' };
    case 'restaurant':
      return { iconKey: 'burger', emoji: '🍽️', hex: '#EA580C', gpxSym: 'Restaurant' };
    case 'ipa_brewery':
      return { iconKey: 'beer', emoji: '🍺', hex: '#B45309', gpxSym: 'Bar' };
    case 'breakfast':
      return { iconKey: 'bakery', emoji: '🥐', hex: '#C2410C', gpxSym: 'Restaurant' };
    case 'apres_ski':
      return { iconKey: 'apres', emoji: '🍻', hex: '#7C3AED', gpxSym: 'Bar' };
    case 'hot_springs':
      return { iconKey: 'hotsprings', emoji: '♨️', hex: '#0891B2', gpxSym: 'Hot Spring' };
    case 'groceries':
      return { iconKey: 'grocery', emoji: '🛒', hex: '#16A34A', gpxSym: 'Shopping Center' };
    case 'ski_shop':
      return { iconKey: 'skishop', emoji: '🎿', hex: '#2563EB', gpxSym: 'Skiing' };
    case 'national_park':
      return { iconKey: 'wildlife-bison', emoji: '🦬', hex: '#15803D', gpxSym: 'Park' };
    case 'see':
    default:
      return { iconKey: 'see', emoji: '📸', hex: '#4F46E5', gpxSym: 'Scenic Area' };
  }
}

export function getRvVisualMeta(spot: RvSpot): MapVisualMeta {
  if (spot.category === 'warning_no_camp') {
    return { iconKey: 'alert', emoji: '⛔', hex: '#DC2626', gpxSym: 'Danger Area' };
  }
  if (spot.category === 'dump_station') {
    return { iconKey: 'dump', emoji: '💧', hex: '#0284C7', gpxSym: 'Restroom' };
  }
  if (spot.category === 'propane') {
    return { iconKey: 'propane', emoji: '🔥', hex: '#EA580C', gpxSym: 'Gas Station' };
  }
  if (spot.category === 'overnight_lot' && spot.isFree) {
    return { iconKey: 'rv-day-free', emoji: '$0', hex: '#0891B2', gpxSym: 'Parking Area' };
  }
  if (spot.category === 'overnight_lot') {
    return { iconKey: 'rv-lot-paid', emoji: '🎿', hex: '#4F46E5', gpxSym: 'Campground' };
  }
  if (spot.isFree) {
    return { iconKey: 'rv-free', emoji: '$0', hex: '#059669', gpxSym: 'Campground' };
  }
  return { iconKey: 'rv-paid', emoji: '🚐', hex: '#0F766E', gpxSym: 'RV Park' };
}

function xmlEsc(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function buildScenarioKml(
  scenario: ItineraryScenario,
  useAlpineSafeDetour: boolean
): string {
  const iconStyles = ALL_KML_ICON_KEYS.map(
    (key) => `    <Style id="icon-${key}">
      <IconStyle>
        <scale>1.1</scale>
        <Icon><href>${KML_ICON_BASE}/${key}.png</href></Icon>
      </IconStyle>
    </Style>`
  ).join('\n');

  const dayRoutePlacemarks = scenario.days
    .map((d, idx) => {
      const roadPts = getDayRoadCoords(scenario.id, d.dayNumber, d.routePoints);
      const useAlt = useAlpineSafeDetour && Boolean(d.altDistanceKm);
      const ptsToUse =
        useAlt && d.from.toLowerCase().includes('driggs')
          ? getAlpineDetourCoords().map(([lat, lng]) => ({ lat, lng }))
          : roadPts;
      const coordStr = ptsToUse.map((c) => `${c.lng.toFixed(4)},${c.lat.toFixed(4)},0`).join(' ');
      const dist = useAlt ? d.altDistanceKm! : d.distanceKm;
      const drive = useAlt ? d.altDriveTimeLabel! : d.driveTimeLabel;
      const mapsUrl = useAlt && d.altGoogleMapsDirUrl ? d.altGoogleMapsDirUrl : d.googleMapsDirUrl;
      const log = getDayLogistics(d);
      const styleId = idx % 2 === 0 ? 'routeDayA' : 'routeDayB';
      const wildTxt = log.wildlife.length
        ? `\nAnimaux : ${log.wildlife.map((w) => `${w.emoji} ${w.species} (${w.chance} - ${w.where})`).join(' | ')}`
        : '';
      return `      <Placemark>
        <name>${xmlEsc(`Route J${d.dayNumber} : ${d.from} → ${d.to} (${dist} km)`)}</name>
        <styleUrl>#${styleId}</styleUrl>
        <description>${xmlEsc(`${d.dateLabel} · ${drive}\nOuvrir l'itinéraire routier Google Maps :\n${mapsUrl}\nDodo RV (${log.nightBadge}) : ${d.rvNightLabel}${log.daySkiParking ? `\nParking ski : ${log.daySkiParking.label}` : ''}${wildTxt}`)}</description>
        <LineString><tessellate>1</tessellate><coordinates>${coordStr}</coordinates></LineString>
      </Placemark>`;
    })
    .join('\n');

  const dayStepPlacemarks = scenario.days
    .map((d) => {
      const coord = d.routePoints[d.routePoints.length - 1] ?? d.routePoints[0];
      if (!coord) return '';
      const log = getDayLogistics(d);
      const mapsUrl =
        useAlpineSafeDetour && d.altGoogleMapsDirUrl ? d.altGoogleMapsDirUrl : d.googleMapsDirUrl;
      const sightsTxt = log.sights.length
        ? `\nÀ voir : ${log.sights.map((s) => `${s.emoji} ${s.name} (${s.note})`).join(' | ')}`
        : '';
      const wildTxt = log.wildlife.length
        ? `\nAnimaux possibles : ${log.wildlife.map((w) => `${w.emoji} ${w.species} (${w.chance}) — ${w.where}`).join(' | ')}`
        : '';
      const freeAltTxt = log.freeNightAlt
        ? `\nOption nuit GRATUITE ($0) : ${log.freeNightAlt.label} (${log.freeNightAlt.distanceNote})`
        : '';
      const skiPkgTxt = log.daySkiParking
        ? `\nParking Jour Ski : ${log.daySkiParking.label} — ${log.daySkiParking.distanceNote}`
        : '';
      return `      <Placemark>
        <name>${xmlEsc(`Étape ${d.dayNumber} · ${d.to}`)}</name>
        <styleUrl>#icon-day-${d.dayNumber}</styleUrl>
        <description>${xmlEsc(`${d.dateLabel} — ${d.title}\nDistance : ${d.distanceKm} km (${d.driveTimeLabel})\nGoogle Maps Route : ${mapsUrl}\nSki : ${d.skiSummary}${skiPkgTxt}\nNuit RV (${log.nightBadge}) : ${d.rvNightLabel}${freeAltTxt}${sightsTxt}${wildTxt}`)}</description>
        <Point><coordinates>${coord.lng.toFixed(5)},${coord.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`;
    })
    .join('\n');

  const resortPlacemarks = RESORTS.map((r) => {
    const wildList = r.wildlifeNearby.map((w) => `${w.species} (${w.februaryChance} — ${w.where})`).join(' | ');
    return `      <Placemark>
        <name>${xmlEsc(`⛷️ ${r.shortName} (${r.state})`)}</name>
        <styleUrl>#icon-ski</styleUrl>
        <description>${xmlEsc(`${r.mountainCollectiveRule}\nNeige févr. : ${r.snowFebCm} cm · Dénivelé : ${r.verticalM} m\nTél : ${r.phone}\nParking RV : ${r.rvAccess.dayParking}\nNuit : ${r.rvAccess.overnightRule}\nFaune locale : ${wildList}\nMaps : ${r.googleMapsUrl}`)}</description>
        <Point><coordinates>${r.coords.lng.toFixed(5)},${r.coords.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`;
  }).join('\n');

  const freeRvPlacemarks = RV_SPOTS.filter((s) => s.isFree)
    .map(
      (s) => `      <Placemark>
        <name>${xmlEsc(`$0 GRATUIT — ${s.name}`)}</name>
        <styleUrl>#icon-rv-free</styleUrl>
        <description>${xmlEsc(`${s.priceEstimate}\n${s.address}${s.phone ? `\nTél : ${s.phone}` : ''}\n${s.summary}\nInclus/Exclu : ${s.includedAmenities.join(' · ')}\nMaps : ${s.googleMapsUrl}`)}</description>
        <Point><coordinates>${s.coords.lng.toFixed(5)},${s.coords.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`
    )
    .join('\n');

  const otherRvPlacemarks = RV_SPOTS.filter((s) => !s.isFree)
    .map((s) => {
      const meta = getRvVisualMeta(s);
      return `      <Placemark>
        <name>${xmlEsc(`${meta.emoji} ${s.name}`)}</name>
        <styleUrl>#icon-${meta.iconKey}</styleUrl>
        <description>${xmlEsc(`${s.priceEstimate}\n${s.address}${s.phone ? `\nTél : ${s.phone}` : ''}\n${s.summary}\nInclus/Exclu : ${s.includedAmenities.join(' · ')}\nMaps : ${s.googleMapsUrl}`)}</description>
        <Point><coordinates>${s.coords.lng.toFixed(5)},${s.coords.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`;
    })
    .join('\n');

  const wildlifePlaces = PLACES.filter(
    (p) => p.category === 'national_park' || (p.wildlife && p.wildlife.length > 0)
  );
  const wildlifeIds = new Set(wildlifePlaces.map((p) => p.id));

  const wildlifePlacemarks = wildlifePlaces
    .map((p) => {
      const meta = getPlaceVisualMeta(p);
      const animalsTxt = p.wildlife && p.wildlife.length > 0 ? p.wildlife.join(', ') : 'Faune locale des Rocheuses';
      return `      <Placemark>
        <name>${xmlEsc(`${meta.emoji} ${p.name} (${p.city})`)}</name>
        <styleUrl>#icon-${meta.iconKey}</styleUrl>
        <description>${xmlEsc(`🐾 Animaux visibles : ${animalsTxt}\n📍 Où voir / Accès hiver : ${p.winterAccessNote ?? p.description}\n${p.description}\n🚐 Parking MH-A : ${p.rvParkingNote}${p.phone ? `\nTél : ${p.phone}` : ''}\nMaps : ${p.googleMapsUrl}`)}</description>
        <Point><coordinates>${p.coords.lng.toFixed(5)},${p.coords.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`;
    })
    .join('\n');

  const regularPlacesPlacemarks = PLACES.filter((p) => !wildlifeIds.has(p.id))
    .map((p) => {
      const meta = getPlaceVisualMeta(p);
      return `      <Placemark>
        <name>${xmlEsc(`${meta.emoji} ${p.name} (${p.city})`)}</name>
        <styleUrl>#icon-${meta.iconKey}</styleUrl>
        <description>${xmlEsc(`${p.specialty} [${p.priceLevel}]${p.phone ? `\nTél : ${p.phone}` : ''}\n${p.description}\nVerdict : ${p.redditVerdict}\n🚐 Parking : ${p.rvParkingNote}\nMaps : ${p.googleMapsUrl}`)}</description>
        <Point><coordinates>${p.coords.lng.toFixed(5)},${p.coords.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${xmlEsc(`Powder RV 2027 — ${scenario.name}`)}</name>
    <description>${xmlEsc('Icônes par catégorie, étapes 1–11, nuits gratuites $0, animaux & tracés routiers OSRM pour Google My Maps & Maps.me.')}</description>
    <Style id="routeDayA">
      <LineStyle><color>ffC78402</color><width>5</width></LineStyle>
    </Style>
    <Style id="routeDayB">
      <LineStyle><color>ff0C58EA</color><width>5</width></LineStyle>
    </Style>
${iconStyles}
    <Folder>
      <name>${xmlEsc(`🛣️ Routes & Étapes 1–11 (${scenario.name})`)}</name>
${dayRoutePlacemarks}
${dayStepPlacemarks}
    </Folder>
    <Folder>
      <name>⛷️ Stations de Ski Mountain Collective (8)</name>
${resortPlacemarks}
    </Folder>
    <Folder>
      <name>🚐 Camping-Car GRATUIT ($0)</name>
${freeRvPlacemarks}
    </Folder>
    <Folder>
      <name>🚐 RV Parks, Vidanges, Propane &amp; Alertes</name>
${otherRvPlacemarks}
    </Folder>
    <Folder>
      <name>🦬 Parcs &amp; Spots Animaux (Où les voir)</name>
${wildlifePlacemarks}
    </Folder>
    <Folder>
      <name>🍔 Restos, 🍺 IPA, ♨️ Sources, 🛒 Courses &amp; 🎿 Ski Shops</name>
${regularPlacesPlacemarks}
    </Folder>
  </Document>
</kml>`;
}

export function buildScenarioGpx(
  scenario: ItineraryScenario,
  useAlpineSafeDetour: boolean
): string {
  const dayStepWpts = scenario.days
    .map((d) => {
      const c = d.routePoints[d.routePoints.length - 1] ?? d.routePoints[0];
      if (!c) return '';
      const log = getDayLogistics(d);
      const mapsUrl =
        useAlpineSafeDetour && d.altGoogleMapsDirUrl ? d.altGoogleMapsDirUrl : d.googleMapsDirUrl;
      return `  <wpt lat="${c.lat.toFixed(5)}" lon="${c.lng.toFixed(5)}">
    <name>${xmlEsc(`${d.dayNumber}. ${d.to}`)}</name>
    <desc>${xmlEsc(`${d.dateLabel} · ${d.title} · ${log.nightBadge} (${d.rvNightLabel}) · Maps: ${mapsUrl}`)}</desc>
    <sym>Flag, Blue</sym>
    <type>Étape ${d.dayNumber}</type>
  </wpt>`;
    })
    .join('\n');

  const resortWpts = RESORTS.map(
    (r) => `  <wpt lat="${r.coords.lat.toFixed(5)}" lon="${r.coords.lng.toFixed(5)}">
    <name>${xmlEsc(`⛷️ ${r.shortName}`)}</name>
    <desc>${xmlEsc(`${r.mountainCollectiveRule} · Tél: ${r.phone} · Parking: ${r.rvAccess.dayParking}`)}</desc>
    <sym>Skiing</sym>
    <type>Station de Ski</type>
  </wpt>`
  ).join('\n');

  const rvWpts = RV_SPOTS.map((s) => {
    const meta = getRvVisualMeta(s);
    return `  <wpt lat="${s.coords.lat.toFixed(5)}" lon="${s.coords.lng.toFixed(5)}">
    <name>${xmlEsc(`${meta.emoji} ${s.name}`)}</name>
    <desc>${xmlEsc(`${s.priceEstimate}${s.phone ? ` · Tél: ${s.phone}` : ''} · ${s.address} · ${s.summary}`)}</desc>
    <sym>${xmlEsc(meta.gpxSym)}</sym>
    <type>${s.isFree ? 'Camping Gratuit $0' : s.category}</type>
  </wpt>`;
  }).join('\n');

  const placeWpts = PLACES.map((p) => {
    const meta = getPlaceVisualMeta(p);
    const wildStr =
      p.wildlife && p.wildlife.length > 0 ? ` · Animaux: ${p.wildlife.join(', ')} (${p.winterAccessNote ?? ''})` : '';
    return `  <wpt lat="${p.coords.lat.toFixed(5)}" lon="${p.coords.lng.toFixed(5)}">
    <name>${xmlEsc(`${meta.emoji} ${p.name} (${p.city})`)}</name>
    <desc>${xmlEsc(`${p.specialty} [${p.priceLevel}]${p.phone ? ` · Tél: ${p.phone}` : ''}${wildStr}`)}</desc>
    <sym>${xmlEsc(meta.gpxSym)}</sym>
    <type>${xmlEsc(p.category)}</type>
  </wpt>`;
  }).join('\n');

  const tracks = scenario.days
    .map((d) => {
      const roadPts = getDayRoadCoords(scenario.id, d.dayNumber, d.routePoints);
      const useAlt = useAlpineSafeDetour && Boolean(d.altDistanceKm);
      const ptsToUse =
        useAlt && d.from.toLowerCase().includes('driggs')
          ? getAlpineDetourCoords().map(([lat, lng]) => ({ lat, lng }))
          : roadPts;
      const trkpts = ptsToUse
        .map((c) => `      <trkpt lat="${c.lat.toFixed(4)}" lon="${c.lng.toFixed(4)}"></trkpt>`)
        .join('\n');
      const mapsUrl = useAlt && d.altGoogleMapsDirUrl ? d.altGoogleMapsDirUrl : d.googleMapsDirUrl;
      return `  <trk>
    <name>${xmlEsc(`J${d.dayNumber} · ${d.from} -> ${d.to} (${d.distanceKm} km)`)}</name>
    <desc>${xmlEsc(`${d.dateLabel} · Route Google Maps: ${mapsUrl}`)}</desc>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Powder RV Roadtrip 2027" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata><name>${xmlEsc(`Powder RV 2027 — ${scenario.name}`)}</name></metadata>
${dayStepWpts}
${resortWpts}
${rvWpts}
${placeWpts}
${tracks}
</gpx>`;
}

export function exportScenarioToKml(
  scenario: ItineraryScenario,
  useAlpineSafeDetour: boolean
): void {
  const kml = buildScenarioKml(scenario, useAlpineSafeDetour);
  const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `powder-rv-${scenario.id}.kml`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportScenarioToGpx(
  scenario: ItineraryScenario,
  useAlpineSafeDetour: boolean
): void {
  const gpx = buildScenarioGpx(scenario, useAlpineSafeDetour);
  const blob = new Blob([gpx], { type: 'application/gpx+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `powder-rv-${scenario.id}.gpx`;
  a.click();
  URL.revokeObjectURL(url);
}

export function getGoogleMapsRouteParts(scenario: ItineraryScenario): {
  outboundUrl: string;
  returnUrl: string;
} {
  const buildDirUrl = (coords: Coordinates[]): string => {
    if (coords.length < 2) {
      return 'https://www.google.com/maps';
    }
    const origin = `${coords[0].lat.toFixed(4)},${coords[0].lng.toFixed(4)}`;
    const dest = `${coords[coords.length - 1].lat.toFixed(4)},${coords[coords.length - 1].lng.toFixed(4)}`;
    const mid = coords
      .slice(1, -1)
      .slice(0, 8)
      .map((c) => `${c.lat.toFixed(4)},${c.lng.toFixed(4)}`)
      .join('|');
    return `https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}${mid ? `&waypoints=${encodeURIComponent(mid)}` : ''}`;
  };

  const dayEndpoints: Coordinates[] = [];
  for (const d of scenario.days) {
    const first = d.routePoints[0];
    const last = d.routePoints[d.routePoints.length - 1];
    if (dayEndpoints.length === 0 && first) dayEndpoints.push(first);
    if (last) {
      const prev = dayEndpoints[dayEndpoints.length - 1];
      if (!prev || prev.lat !== last.lat || prev.lng !== last.lng) {
        dayEndpoints.push(last);
      }
    }
  }

  const splitIdx = Math.ceil(dayEndpoints.length / 2);
  const firstHalf = dayEndpoints.slice(0, Math.max(2, splitIdx + 1));
  const secondHalf = dayEndpoints.slice(Math.max(0, splitIdx));

  return {
    outboundUrl: buildDirUrl(firstHalf),
    returnUrl: buildDirUrl(secondHalf),
  };
}
