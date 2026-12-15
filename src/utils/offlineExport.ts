import { getDayLogistics } from '../data/dayLogistics';
import { PLACES } from '../data/places';
import { CHECKLIST_ITEMS, RENTAL_INFO } from '../data/rentalInfo';
import { RESORTS } from '../data/resorts';
import { RV_SPOTS } from '../data/rvSpots';
import type { ItineraryScenario } from '../types';
import { assetUrl } from './assetUrl';
import { getPlaceVisualMeta, getRvVisualMeta } from './mapExport';

export const OFFLINE_CACHE_NAME = 'powder-rv-offline-v4';
export const OFFLINE_CACHED_AT_KEY = 'powder_rv_offline_cached_at';

export function collectOfflineAssetUrls(): string[] {
  const urls = new Set<string>();

  urls.add(assetUrl('/'));
  urls.add(assetUrl('/index.html'));
  urls.add(assetUrl('/favicon.svg'));
  urls.add(assetUrl('/manifest.webmanifest'));

  document.querySelectorAll<HTMLScriptElement>('script[src]').forEach((el) => {
    if (el.src.startsWith(window.location.origin)) urls.add(el.src);
  });
  document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href]').forEach((el) => {
    if (el.href.startsWith(window.location.origin)) urls.add(el.href);
  });

  for (const r of RESORTS) {
    urls.add(assetUrl(r.trailMapImage));
    urls.add(assetUrl(r.heroImage));
    for (const g of r.gallery) {
      urls.add(assetUrl(g.url));
    }
  }

  urls.add(assetUrl('/images/real-canadream-calgary.jpg'));
  for (const s of RV_SPOTS) {
    urls.add(assetUrl(s.image));
  }

  return Array.from(urls);
}

export async function cacheOfflinePack(
  onProgress?: (done: number, total: number) => void
): Promise<{ cached: number; failed: number; total: number }> {
  const urlSet = new Set(collectOfflineAssetUrls());

  try {
    const manifestUrl = assetUrl('/offline-chunks.json');
    const manifestRes = await fetch(manifestUrl, { cache: 'no-cache' });
    if (manifestRes.ok) {
      const chunks = (await manifestRes.json()) as unknown;
      if (Array.isArray(chunks)) {
        urlSet.add(manifestUrl);
        for (const chunk of chunks) {
          if (typeof chunk === 'string' && chunk.length > 0) {
            urlSet.add(assetUrl(`/${chunk}`));
          }
        }
      }
    }
  } catch {
    // Dev server or offline: fall back to DOM script/link URLs
  }

  const urls = Array.from(urlSet);
  const total = urls.length;

  if (!('caches' in window)) {
    return { cached: 0, failed: total, total };
  }

  const cache = await caches.open(OFFLINE_CACHE_NAME);
  let done = 0;
  let cached = 0;
  let failed = 0;
  const batchSize = 6;

  for (let i = 0; i < urls.length; i += batchSize) {
    const chunk = urls.slice(i, i + batchSize);
    await Promise.all(
      chunk.map(async (u) => {
        try {
          const res = await fetch(u, { cache: 'no-cache' });
          if (res.ok) {
            await cache.put(u, res);
            cached++;
          } else {
            failed++;
          }
        } catch {
          failed++;
        } finally {
          done++;
          onProgress?.(done, total);
        }
      })
    );
  }

  try {
    localStorage.setItem(OFFLINE_CACHED_AT_KEY, new Date().toISOString());
  } catch {
    // ignore storage errors
  }

  return { cached, failed, total };
}

function escHtml(v: string): string {
  return v
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function buildStandaloneOfflineRoadbookHtml(
  scenario: ItineraryScenario,
  useAlpineSafeDetour: boolean
): string {
  const daysHtml = scenario.days
    .map((day) => {
      const useAlt = useAlpineSafeDetour && Boolean(day.altDistanceKm);
      const dist = useAlt ? day.altDistanceKm! : day.distanceKm;
      const drive = useAlt ? day.altDriveTimeLabel! : day.driveTimeLabel;
      const mapsUrl = useAlt && day.altGoogleMapsDirUrl ? day.altGoogleMapsDirUrl : day.googleMapsDirUrl;
      const log = getDayLogistics(day);
      const rvSpot = RV_SPOTS.find((s) => s.id === day.rvSpotId);

      return `
        <section class="card">
          <div class="head">
            <span class="pill step">${day.dayNumber} · ${escHtml(day.dateLabel)}</span>
            <span class="pill ${log.nightIsFree ? 'free' : 'paid'}">${log.nightIsFree ? '✅ $0 GRATUIT' : '🚐 PAYANT'} — ${escHtml(log.nightBadge)}</span>
            ${log.daySkiParking ? `<span class="pill free">⛷️ Parking ski ${log.daySkiParking.isFree ? 'GRATUIT ($0)' : 'Payant'}</span>` : ''}
            <a class="pill link" href="${escHtml(mapsUrl)}" target="_blank">🗺️ Trajet Google Maps</a>
          </div>
          <h3>${escHtml(day.title)}</h3>
          <p class="muted">${escHtml(day.from)} → ${escHtml(day.to)} · <strong>${dist} km</strong> (${escHtml(drive)})</p>
          <div class="grid">
            <div class="box">
              <strong>⛷️ Ski &amp; Parking Jour :</strong>
              <p>${escHtml(day.skiSummary)}</p>
              ${log.daySkiParking ? `<p><strong>Parking jour :</strong> ${escHtml(log.daySkiParking.label)} — ${escHtml(log.daySkiParking.distanceNote)}</p>` : ''}
            </div>
            <div class="box">
              <strong>🚐 Dodo RV :</strong>
              <p>${escHtml(day.rvNightLabel)} (${escHtml(log.nightDistanceNote)})</p>
              ${rvSpot?.phone ? `<p>Tél : <a href="tel:${escHtml(rvSpot.phone.replace(/[^+\d]/g, ''))}">${escHtml(rvSpot.phone)}</a> · GPS : ${rvSpot.coords.lat.toFixed(4)}, ${rvSpot.coords.lng.toFixed(4)}</p>` : ''}
              ${log.freeNightAlt ? `<p class="tip">💡 Alternative $0 GRATUITE : ${escHtml(log.freeNightAlt.label)} (${escHtml(log.freeNightAlt.distanceNote)})</p>` : ''}
              ${day.dumpPropaneReminder ? `<p class="warn">💧🔥 ${escHtml(day.dumpPropaneReminder)}</p>` : ''}
            </div>
            <div class="box">
              <strong>📸 À voir &amp; 🦬 Animaux sur la route :</strong>
              <p>${log.sights.map((s) => `${escHtml(s.emoji)} ${escHtml(s.name)}`).join(' · ') || escHtml(day.seeOnRoute)}</p>
              <p>${log.wildlife.map((w) => `${escHtml(w.emoji)} <strong>${escHtml(w.species)}</strong> (${escHtml(w.chance)} — ${escHtml(w.where)})`).join('<br>')}</p>
              <p class="warn">⛔ ${escHtml(day.avoidOnRoute)}</p>
            </div>
          </div>
        </section>`;
    })
    .join('\n');

  const rvHtml = RV_SPOTS.map((s) => {
    const meta = getRvVisualMeta(s);
    return `
      <tr>
        <td>${meta.emoji} <strong>${escHtml(s.name)}</strong><br><small>${escHtml(s.address)}</small></td>
        <td>${s.isFree ? '✅ $0 GRATUIT' : s.pricingType === 'warning' ? '⛔ ALERTE' : '🚐 PAYANT'}<br><small>${escHtml(s.priceEstimate)}</small></td>
        <td>${s.phone ? `<a href="tel:${escHtml(s.phone.replace(/[^+\d]/g, ''))}">${escHtml(s.phone)}</a>` : '—'}</td>
        <td><a href="${escHtml(s.googleMapsUrl)}" target="_blank">${s.coords.lat.toFixed(4)}, ${s.coords.lng.toFixed(4)}</a></td>
      </tr>`;
  }).join('\n');

  const wildlifePlaces = PLACES.filter(
    (p) => p.category === 'national_park' || (p.wildlife && p.wildlife.length > 0)
  );
  const wildlifeRows = wildlifePlaces
    .map((p) => {
      const meta = getPlaceVisualMeta(p);
      return `
      <tr>
        <td>${meta.emoji} <strong>${escHtml(p.name)}</strong><br><small>${escHtml(p.city)}</small></td>
        <td>${escHtml((p.wildlife ?? []).join(', '))}</td>
        <td>${escHtml(p.winterAccessNote ?? p.description)}</td>
        <td><a href="${escHtml(p.googleMapsUrl)}" target="_blank">Maps (${p.coords.lat.toFixed(4)}, ${p.coords.lng.toFixed(4)})</a></td>
      </tr>`;
    })
    .join('\n');

  const placesRows = PLACES.filter(
    (p) => p.category !== 'national_park' && !(p.wildlife && p.wildlife.length > 0)
  )
    .map((p) => {
      const meta = getPlaceVisualMeta(p);
      return `
      <tr>
        <td>${meta.emoji} <strong>${escHtml(p.name)}</strong> (${escHtml(p.city)})<br><small>${escHtml(p.specialty)} · ${escHtml(p.priceLevel)}</small></td>
        <td>${escHtml(p.rvParkingNote)}</td>
        <td>${p.phone ? `<a href="tel:${escHtml(p.phone.replace(/[^+\d]/g, ''))}">${escHtml(p.phone)}</a>` : '—'}</td>
        <td><a href="${escHtml(p.googleMapsUrl)}" target="_blank">${p.coords.lat.toFixed(4)}, ${p.coords.lng.toFixed(4)}</a></td>
      </tr>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Roadbook Hors-Ligne · ${escHtml(scenario.name)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 16px; background: #f4f6f9; color: #0f233a; line-height: 1.45; }
  .wrap { max-width: 980px; margin: 0 auto; }
  h1 { margin: 0 0 6px; font-size: 22px; }
  h2 { margin-top: 24px; font-size: 18px; }
  .card { background: #fff; border: 1px solid #dbe2ea; border-radius: 16px; padding: 14px; margin: 12px 0; }
  .head { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
  .pill { display: inline-block; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; background: #e2e8f0; text-decoration: none; }
  .pill.step { background: #0f233a; color: #fff; }
  .pill.free { background: #d1fae5; color: #065f46; }
  .pill.paid { background: #fef3c7; color: #92400e; }
  .pill.link { background: #e0f2fe; color: #0369a1; }
  .muted { color: #475569; font-size: 13px; margin: 4px 0 10px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 10px; font-size: 13px; }
  .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 10px; }
  .box p { margin: 4px 0; }
  .tip { color: #065f46; font-weight: 600; }
  .warn { color: #9f1239; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; background: #fff; margin-bottom: 16px; }
  th, td { border: 1px solid #dbe2ea; padding: 8px; text-align: left; vertical-align: top; }
  th { background: #0f233a; color: #fff; }
  a { color: #0284c7; font-weight: 700; }
</style>
</head>
<body>
<div class="wrap">
  <h1>🚐 Powder RV Roadbook Hors-Ligne · ${escHtml(scenario.name)}</h1>
  <p class="muted">Devis CanaDream #${RENTAL_INFO.quoteRef} · ${RENTAL_INFO.pickup.dateLabel} → ${RENTAL_INFO.dropoff.dateLabel} · Tel urgence CanaDream : <a href="tel:+18003477126">+1 800-347-7126</a></p>
  <h2>❄️ Règles critiques hiver (-30°C)</h2>
  <div class="card">${RENTAL_INFO.winterRules.map((r) => `<p><strong>${escHtml(r.title)} (${escHtml(r.tempBadge)}) :</strong> ${escHtml(r.alertThreshold)} → <em>${escHtml(r.actionReflex)}</em></p>`).join('')}</div>
  <h2>🗓️ Itinéraire Jour par Jour (${scenario.days.length} jours)</h2>
  ${daysHtml}
  <h2>🦬 Guide Animaux &amp; Parcs (Où les voir en février)</h2>
  <table><thead><tr><th>Site</th><th>Animaux observables</th><th>Où les voir / Accès hiver</th><th>Maps &amp; GPS</th></tr></thead><tbody>${wildlifeRows}</tbody></table>
  <h2>💧 Annuaire Spots RV, Gratuités ($0) &amp; Vidanges (GPS)</h2>
  <table><thead><tr><th>Spot &amp; Adresse</th><th>Tarif</th><th>Tél +1</th><th>Maps &amp; GPS</th></tr></thead><tbody>${rvHtml}</tbody></table>
  <h2>🍔 Restos, 🍺 IPA, ♨️ Sources, 🛒 Courses &amp; 🎿 Ski Shops</h2>
  <table><thead><tr><th>Adresse</th><th>Parking RV 9 m</th><th>Tél +1</th><th>Maps &amp; GPS</th></tr></thead><tbody>${placesRows}</tbody></table>
  <h2>✅ Check-list Expédition</h2>
  <div class="card"><ul>${CHECKLIST_ITEMS.map((c) => `<li>${escHtml(c.emoji ?? '•')} <strong>[${escHtml(c.category)}${c.when ? ` · ${escHtml(c.when)}` : ''}]</strong> ${escHtml(c.title ?? c.text)}</li>`).join('')}</ul></div>
</div>
</body>
</html>`;
}

export function downloadStandaloneOfflineRoadbook(
  scenario: ItineraryScenario,
  useAlpineSafeDetour: boolean
): void {
  const html = buildStandaloneOfflineRoadbookHtml(scenario, useAlpineSafeDetour);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Powder-RV-Roadbook-${scenario.id}-HorsLigne.html`;
  a.click();
  URL.revokeObjectURL(url);
}
