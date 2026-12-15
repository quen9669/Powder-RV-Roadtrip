import { getDayLogistics } from '../data/dayLogistics';
import { CHECKLIST_ITEMS, RENTAL_INFO } from '../data/rentalInfo';
import { RESORTS } from '../data/resorts';
import { RV_SPOTS } from '../data/rvSpots';
import type { ItineraryScenario } from '../types';
import { assetUrl } from './assetUrl';

export const OFFLINE_CACHE_NAME = 'powder-rv-offline-v2';
export const OFFLINE_CACHED_AT_KEY = 'powder_rv_offline_cached_at';

export function collectOfflineAssetUrls(): string[] {
  const urls = new Set<string>();

  // Page shell + PWA files
  urls.add(assetUrl('/'));
  urls.add(assetUrl('/index.html'));
  urls.add(assetUrl('/favicon.svg'));
  urls.add(assetUrl('/manifest.webmanifest'));

  // Built JS & CSS loaded in DOM
  document.querySelectorAll<HTMLScriptElement>('script[src]').forEach((el) => {
    if (el.src.startsWith(window.location.origin)) urls.add(el.src);
  });
  document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href]').forEach((el) => {
    if (el.href.startsWith(window.location.origin)) urls.add(el.href);
  });

  // All 8 HD trail maps & resort hero/gallery photos
  for (const r of RESORTS) {
    urls.add(assetUrl(r.trailMapImage));
    urls.add(assetUrl(r.heroImage));
    for (const g of r.gallery) {
      urls.add(assetUrl(g.url));
    }
  }

  // All 30 RV spots (critical offline) + RV guide hero
  urls.add(assetUrl('/images/real-canadream-calgary.jpg'));
  for (const s of RV_SPOTS) {
    urls.add(assetUrl(s.image));
  }

  return Array.from(urls);
}

export async function cacheOfflinePack(
  onProgress?: (done: number, total: number) => void
): Promise<{ cached: number; failed: number; total: number }> {
  const urls = collectOfflineAssetUrls();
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

export function downloadStandaloneOfflineRoadbook(
  scenario: ItineraryScenario,
  useAlpineSafeDetour: boolean
): void {
  const daysHtml = scenario.days
    .map((day) => {
      const useAlt = useAlpineSafeDetour && Boolean(day.altDistanceKm);
      const dist = useAlt ? day.altDistanceKm! : day.distanceKm;
      const drive = useAlt ? day.altDriveTimeLabel! : day.driveTimeLabel;
      const log = getDayLogistics(day);
      const rvSpot = RV_SPOTS.find((s) => s.id === day.rvSpotId);

      return `
        <section class="card">
          <div class="head">
            <span class="pill">Jour ${day.dayNumber} · ${escHtml(day.dateLabel)}</span>
            <span class="pill ${log.nightIsFree ? 'free' : 'paid'}">${escHtml(log.nightBadge)}</span>
            ${log.daySkiParking ? `<span class="pill free">🎿 Parking ski ${log.daySkiParking.isFree ? 'GRATUIT ($0)' : 'Payant'}</span>` : ''}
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
              ${log.freeNightAlt ? `<p class="tip">💡 Alternative GRATUITE ($0) : ${escHtml(log.freeNightAlt.label)} (${escHtml(log.freeNightAlt.distanceNote)})</p>` : ''}
              ${day.dumpPropaneReminder ? `<p class="warn">💧🔥 ${escHtml(day.dumpPropaneReminder)}</p>` : ''}
            </div>
            <div class="box">
              <strong>📸 À voir &amp; 🦌 Animaux :</strong>
              <p>${log.sights.map((s) => `${escHtml(s.emoji)} ${escHtml(s.name)}`).join(' · ') || escHtml(day.seeOnRoute)}</p>
              <p>${log.wildlife.map((w) => `${escHtml(w.emoji)} ${escHtml(w.species)} (${escHtml(w.chance)})`).join(' · ')}</p>
              <p class="warn">⚠️ ${escHtml(day.avoidOnRoute)}</p>
            </div>
          </div>
        </section>`;
    })
    .join('\n');

  const rvHtml = RV_SPOTS.map(
    (s) => `
      <tr>
        <td><strong>${escHtml(s.name)}</strong><br><small>${escHtml(s.address)}</small></td>
        <td>${s.isFree ? '✅ GRATUIT ($0)' : s.pricingType === 'warning' ? '⛔ ALERTE' : '💳 PAYANT'}<br><small>${escHtml(s.priceEstimate)}</small></td>
        <td>${s.phone ? `<a href="tel:${escHtml(s.phone.replace(/[^+\d]/g, ''))}">${escHtml(s.phone)}</a>` : '—'}</td>
        <td>${s.coords.lat.toFixed(4)}, ${s.coords.lng.toFixed(4)}</td>
      </tr>`
  ).join('\n');

  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Roadbook Hors-Ligne · ${escHtml(scenario.name)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; margin: 0; padding: 16px; background: #f4f6f9; color: #0f233a; line-height: 1.45; }
  .wrap { max-width: 960px; margin: 0 auto; }
  h1 { margin: 0 0 6px; font-size: 22px; }
  .card { background: #fff; border: 1px solid #dbe2ea; border-radius: 16px; padding: 14px; margin: 12px 0; }
  .head { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
  .pill { display: inline-block; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; background: #e2e8f0; }
  .pill.free { background: #d1fae5; color: #065f46; }
  .pill.paid { background: #fef3c7; color: #92400e; }
  .muted { color: #475569; font-size: 13px; margin: 4px 0 10px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; font-size: 13px; }
  .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 10px; }
  .box p { margin: 4px 0; }
  .tip { color: #065f46; font-weight: 600; }
  .warn { color: #9f1239; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; background: #fff; }
  th, td { border: 1px solid #dbe2ea; padding: 8px; text-align: left; }
  th { background: #0f233a; color: #fff; }
  a { color: #0284c7; font-weight: 700; }
</style>
</head>
<body>
<div class="wrap">
  <h1>🚐 Powder RV Roadbook Hors-Ligne · ${escHtml(scenario.name)}</h1>
  <p class="muted">Devis CanaDream #${RENTAL_INFO.quoteRef} · ${RENTAL_INFO.pickup.dateLabel} → ${RENTAL_INFO.dropoff.dateLabel} · Tel urgence CanaDream : <a href="tel:+18003477126">+1 800-347-7126</a></p>
  <h2>❄️ Règles critiques hiver (-30°C)</h2>
  <div class="card">${RENTAL_INFO.winterRules.map((r) => `<p><strong>${escHtml(r.title)} :</strong> ${escHtml(r.summary)}</p>`).join('')}</div>
  <h2>🗓️ Itinéraire Jour par Jour (${scenario.days.length} jours)</h2>
  ${daysHtml}
  <h2>💧 Annuaire Spots RV, Gratuités &amp; Vidanges (GPS)</h2>
  <table><thead><tr><th>Spot &amp; Adresse</th><th>Tarif</th><th>Tél +1</th><th>GPS</th></tr></thead><tbody>${rvHtml}</tbody></table>
  <h2>✅ Check-list express</h2>
  <div class="card"><ul>${CHECKLIST_ITEMS.map((c) => `<li><strong>[${escHtml(c.category)}]</strong> ${escHtml(c.text)}</li>`).join('')}</ul></div>
</div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Powder-RV-Roadbook-${scenario.id}-HorsLigne.html`;
  a.click();
  URL.revokeObjectURL(url);
}
