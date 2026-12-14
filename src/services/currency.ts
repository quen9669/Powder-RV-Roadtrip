export interface LiveFxRates {
  cadPerUsd: number;
  cadPerEur: number;
  updatedAt: string;
  isLive: boolean;
}

const FX_CACHE_KEY = 'powder_rv_fx_v1';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export const FALLBACK_FX_RATES: LiveFxRates = {
  cadPerUsd: 1.4,
  cadPerEur: 1.54,
  updatedAt: 'Secours hors ligne',
  isLive: false,
};

export async function fetchLiveFxRates(forceRefresh = false): Promise<LiveFxRates> {
  if (!forceRefresh) {
    try {
      const raw = localStorage.getItem(FX_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { savedAt: number; rates: LiveFxRates };
        if (Date.now() - parsed.savedAt < CACHE_TTL_MS && parsed.rates?.cadPerEur) {
          return parsed.rates;
        }
      }
    } catch {
      // ignore localStorage read errors
    }
  }

  try {
    const res = await fetch('https://open.er-api.com/v6/latest/CAD');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      time_last_update_utc?: string;
      rates?: { EUR?: number; USD?: number };
    };
    const eurPerCad = data.rates?.EUR;
    const usdPerCad = data.rates?.USD;
    if (!eurPerCad || !usdPerCad) throw new Error('Missing FX rates');

    const dateLabel = data.time_last_update_utc
      ? data.time_last_update_utc.slice(5, 16)
      : 'Live';
    const rates: LiveFxRates = {
      cadPerUsd: Number((1 / usdPerCad).toFixed(4)),
      cadPerEur: Number((1 / eurPerCad).toFixed(4)),
      updatedAt: `Taux Live (${dateLabel})`,
      isLive: true,
    };

    try {
      localStorage.setItem(FX_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), rates }));
    } catch {
      // ignore quota errors
    }
    return rates;
  } catch {
    return FALLBACK_FX_RATES;
  }
}
