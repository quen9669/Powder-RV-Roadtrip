import { PLACES } from '../data/places';
import { RESORTS } from '../data/resorts';
import { RV_SPOTS } from '../data/rvSpots';
import type { Coordinates, ItineraryScenario } from '../types';

function xmlEsc(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function getAllScenarioCoords(
  scenario: ItineraryScenario,
  useAlpineSafeDetour: boolean
): Coordinates[] {
  const pts: Coordinates[] = [];
  for (const day of scenario.days) {
    const src = day.routePoints;
    for (const p of src) {
      const prev = pts[pts.length - 1];
      if (!prev || prev.lat !== p.lat || prev.lng !== p.lng) {
        pts.push(p);
      }
    }
    if (useAlpineSafeDetour && day.altDistanceKm && day.from.toLowerCase().includes('driggs')) {
      pts.push({ lat: 43.165, lng: -111.012 }); // Alpine WY safe pass point
    }
  }
  return pts;
}

export function buildScenarioKml(
  scenario: ItineraryScenario,
  useAlpineSafeDetour: boolean
): string {
  const trackCoords = getAllScenarioCoords(scenario, useAlpineSafeDetour)
    .map((c) => `${c.lng.toFixed(5)},${c.lat.toFixed(5)},0`)
    .join(' ');

  const dayPlacemarks = scenario.days
    .map((d) => {
      const coord = d.routePoints[d.routePoints.length - 1] ?? d.routePoints[0];
      if (!coord) return '';
      const rv = RV_SPOTS.find((s) => s.id === d.rvSpotId);
      const priceLabel = rv?.isFree ? 'GRATUIT ($0)' : rv?.priceEstimate ?? 'Étape RV';
      return `      <Placemark>
        <name>${xmlEsc(`J${d.dayNumber} · ${d.to}`)}</name>
        <description>${xmlEsc(`${d.dateLabel} — ${d.title}\nSki : ${d.skiSummary}\nNuit RV (${priceLabel}) : ${d.rvNightLabel}\nVoir : ${d.seeOnRoute}`)}</description>
        <Point><coordinates>${coord.lng.toFixed(5)},${coord.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`;
    })
    .join('\n');

  const resortPlacemarks = RESORTS.map(
    (r) => `      <Placemark>
        <name>${xmlEsc(`🏔️ ${r.shortName} (${r.state})`)}</name>
        <description>${xmlEsc(`${r.mountainCollectiveRule}\nNeige févr. : ${r.snowFebCm} cm · Tél : ${r.phone}\nRV : ${r.rvAccess.dayParking}`)}</description>
        <Point><coordinates>${r.coords.lng.toFixed(5)},${r.coords.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`
  ).join('\n');

  const freeRvPlacemarks = RV_SPOTS.filter((s) => s.isFree)
    .map(
      (s) => `      <Placemark>
        <name>${xmlEsc(`✅ GRATUIT $0 — ${s.name}`)}</name>
        <description>${xmlEsc(`${s.priceEstimate}\n${s.address}${s.phone ? `\nTél : ${s.phone}` : ''}\n${s.summary}`)}</description>
        <Point><coordinates>${s.coords.lng.toFixed(5)},${s.coords.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`
    )
    .join('\n');

  const paidRvPlacemarks = RV_SPOTS.filter((s) => !s.isFree)
    .map(
      (s) => `      <Placemark>
        <name>${xmlEsc(`${s.pricingType === 'warning' ? '⛔' : '💳'} ${s.name}`)}</name>
        <description>${xmlEsc(`${s.priceEstimate}\n${s.address}${s.phone ? `\nTél : ${s.phone}` : ''}\n${s.summary}`)}</description>
        <Point><coordinates>${s.coords.lng.toFixed(5)},${s.coords.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`
    )
    .join('\n');

  const placesPlacemarks = PLACES.map(
    (p) => `      <Placemark>
        <name>${xmlEsc(`${p.name} (${p.city})`)}</name>
        <description>${xmlEsc(`${p.specialty} [${p.priceLevel}]${p.phone ? `\nTél : ${p.phone}` : ''}\n${p.description}`)}</description>
        <Point><coordinates>${p.coords.lng.toFixed(5)},${p.coords.lat.toFixed(5)},0</coordinates></Point>
      </Placemark>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${xmlEsc(`Powder RV 2027 — ${scenario.name}`)}</name>
    <description>${xmlEsc('Importable directement dans Google My Maps et Maps.me / Organic Maps (100% hors ligne).')}</description>
    <Style id="routeLine">
      <LineStyle><color>ffea580c</color><width>4</width></LineStyle>
    </Style>
    <Folder>
      <name>${xmlEsc(`Itinéraire — ${scenario.name}`)}</name>
      <Placemark>
        <name>${xmlEsc(`Tracé RV ${scenario.name}`)}</name>
        <styleUrl>#routeLine</styleUrl>
        <LineString><tessellate>1</tessellate><coordinates>${trackCoords}</coordinates></LineString>
      </Placemark>
${dayPlacemarks}
    </Folder>
    <Folder>
      <name>Stations Mountain Collective (8)</name>
${resortPlacemarks}
    </Folder>
    <Folder>
      <name>Spots Camping-Car GRATUITS ($0)</name>
${freeRvPlacemarks}
    </Folder>
    <Folder>
      <name>RV Parks, Vidanges, Propane &amp; Alertes</name>
${paidRvPlacemarks}
    </Folder>
    <Folder>
      <name>Restos, IPA, Supermarchés, Ski Shops &amp; Parcs</name>
${placesPlacemarks}
    </Folder>
  </Document>
</kml>`;
}

export function buildScenarioGpx(
  scenario: ItineraryScenario,
  useAlpineSafeDetour: boolean
): string {
  const trackPts = getAllScenarioCoords(scenario, useAlpineSafeDetour)
    .map((c) => `      <trkpt lat="${c.lat.toFixed(5)}" lon="${c.lng.toFixed(5)}"></trkpt>`)
    .join('\n');

  const resortWpts = RESORTS.map(
    (r) => `  <wpt lat="${r.coords.lat.toFixed(5)}" lon="${r.coords.lng.toFixed(5)}">
    <name>${xmlEsc(`SKI ${r.shortName}`)}</name>
    <desc>${xmlEsc(`${r.mountainCollectiveRule} · Tél: ${r.phone}`)}</desc>
  </wpt>`
  ).join('\n');

  const rvWpts = RV_SPOTS.map(
    (s) => `  <wpt lat="${s.coords.lat.toFixed(5)}" lon="${s.coords.lng.toFixed(5)}">
    <name>${xmlEsc(`${s.isFree ? '[GRATUIT $0]' : '[RV]'} ${s.name}`)}</name>
    <desc>${xmlEsc(`${s.priceEstimate}${s.phone ? ` · Tél: ${s.phone}` : ''} · ${s.address}`)}</desc>
  </wpt>`
  ).join('\n');

  const placeWpts = PLACES.map(
    (p) => `  <wpt lat="${p.coords.lat.toFixed(5)}" lon="${p.coords.lng.toFixed(5)}">
    <name>${xmlEsc(`${p.name} (${p.city})`)}</name>
    <desc>${xmlEsc(`${p.specialty} [${p.priceLevel}]${p.phone ? ` · Tél: ${p.phone}` : ''}`)}</desc>
  </wpt>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Powder RV Roadtrip 2027" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata><name>${xmlEsc(`Powder RV 2027 — ${scenario.name}`)}</name></metadata>
${resortWpts}
${rvWpts}
${placeWpts}
  <trk>
    <name>${xmlEsc(scenario.name)}</name>
    <trkseg>
${trackPts}
    </trkseg>
  </trk>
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
      .slice(0, 8) // Google Maps URL max waypoints safety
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
