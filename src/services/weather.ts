import type { Resort, WeatherForecast } from '../types';

const CACHE_KEY = 'powder_rv_weather_cache_v3';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface CacheEntry {
  [resortId: string]: WeatherForecast;
}

let inFlightBatch: Promise<Record<string, WeatherForecast>> | null = null;

export function describeWeatherCode(code: number): {
  label: string;
  tone: 'sun' | 'cloud' | 'snow' | 'fog' | 'rain';
} {
  if (code === 0) return { label: 'Grand bleu', tone: 'sun' };
  if (code <= 2) return { label: 'Éclaircies', tone: 'sun' };
  if (code === 3) return { label: 'Couvert', tone: 'cloud' };
  if (code === 45 || code === 48) return { label: 'Brouillard', tone: 'fog' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: 'Pluie / Mixte', tone: 'rain' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: code === 75 || code === 86 ? 'Forte neige !' : 'Chutes de neige', tone: 'snow' };
  }
  if (code >= 95) return { label: 'Orage / Tempête', tone: 'snow' };
  return { label: 'Variable', tone: 'cloud' };
}

function readCache(): CacheEntry {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as CacheEntry) : {};
  } catch {
    return {};
  }
}

function writeCache(cache: CacheEntry): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

function parseSinglePayload(resort: Resort, item: any): WeatherForecast {
  const dailyTimes: string[] = item.daily?.time ?? [];
  const daily = dailyTimes.map((date, idx) => ({
    date,
    weatherCode: Number(item.daily?.weather_code?.[idx] ?? 3),
    tempMaxC: Math.round(Number(item.daily?.temperature_2m_max?.[idx] ?? 0)),
    tempMinC: Math.round(Number(item.daily?.temperature_2m_min?.[idx] ?? -5)),
    snowfallSumCm: Number(Number(item.daily?.snowfall_sum?.[idx] ?? 0).toFixed(1)),
    windMaxKmh: Math.round(Number(item.daily?.wind_speed_10m_max?.[idx] ?? 0)),
  }));

  const next7DaysSnowCm = Number(
    daily.reduce((sum, d) => sum + d.snowfallSumCm, 0).toFixed(1)
  );

  return {
    resortId: resort.id,
    fetchedAt: Date.now(),
    elevationUsedM: resort.elevationMidM,
    currentTempC: Math.round(Number(item.current?.temperature_2m ?? 0)),
    currentWindKmh: Math.round(Number(item.current?.wind_speed_10m ?? 0)),
    currentWeatherCode: Number(item.current?.weather_code ?? 3),
    currentSnowfallCm: Number(Number(item.current?.snowfall ?? 0).toFixed(1)),
    next7DaysSnowCm,
    daily,
  };
}

export async function fetchAllResortsWeather(
  resorts: Resort[],
  forceRefresh = false
): Promise<Record<string, WeatherForecast>> {
  const cache = readCache();
  const now = Date.now();

  const allFresh = resorts.every((r) => {
    const entry = cache[r.id];
    return entry && now - entry.fetchedAt < CACHE_TTL_MS;
  });

  if (!forceRefresh && allFresh) {
    return cache;
  }

  if (inFlightBatch && !forceRefresh) {
    return inFlightBatch;
  }

  inFlightBatch = (async () => {
    try {
      const url = new URL('https://api.open-meteo.com/v1/forecast');
      url.searchParams.set(
        'latitude',
        resorts.map((r) => r.coords.lat.toFixed(4)).join(',')
      );
      url.searchParams.set(
        'longitude',
        resorts.map((r) => r.coords.lng.toFixed(4)).join(',')
      );
      url.searchParams.set(
        'elevation',
        resorts.map((r) => String(r.elevationMidM)).join(',')
      );
      url.searchParams.set('current', 'temperature_2m,weather_code,wind_speed_10m,snowfall');
      url.searchParams.set(
        'daily',
        'weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_speed_10m_max'
      );
      url.searchParams.set('timezone', 'auto');
      url.searchParams.set('forecast_days', '7');

      const res = await fetch(url.toString());
      if (!res.ok) {
        return cache;
      }

      const data = await res.json();
      const items = Array.isArray(data) ? data : [data];
      const nextCache: CacheEntry = { ...cache };

      resorts.forEach((resort, index) => {
        if (items[index]) {
          nextCache[resort.id] = parseSinglePayload(resort, items[index]);
        }
      });

      writeCache(nextCache);
      return nextCache;
    } catch {
      return cache;
    } finally {
      inFlightBatch = null;
    }
  })();

  return inFlightBatch;
}
