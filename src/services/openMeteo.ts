import {
  DailyForecastDay,
  ForecastResponse,
  GeocodingResponse,
  GeocodingResult,
} from '../types/weather';

export class CityNotFoundError extends Error {
  constructor(city: string) {
    super(`City not found: ${city}`);
    this.name = 'CityNotFoundError';
  }
}

export class WeatherApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WeatherApiError';
  }
}

export async function searchCities(
  cityQuery: string,
  signal?: AbortSignal
): Promise<GeocodingResult[]> {
  const trimmed = cityQuery.trim();
  if (!trimmed) {
    throw new CityNotFoundError(cityQuery);
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=5&language=en&format=json`;

  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new WeatherApiError('Unable to reach the geocoding service. Check your network connection.');
  }

  if (!response.ok) {
    throw new WeatherApiError(`Geocoding service responded with status ${response.status}.`);
  }

  const data: GeocodingResponse = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new CityNotFoundError(trimmed);
  }

  return data.results;
}

export async function fetchForecast(
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<ForecastResponse> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
    latitude
  )}&longitude=${encodeURIComponent(
    longitude
  )}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto`;

  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new WeatherApiError('Unable to reach the weather forecast service. Check your network connection.');
  }

  if (!response.ok) {
    throw new WeatherApiError(`Forecast service responded with status ${response.status}.`);
  }

  const data: ForecastResponse = await response.json();
  if (!data.current || !data.daily || !data.daily.time?.length) {
    throw new WeatherApiError('Incomplete forecast payload received from Open-Meteo.');
  }

  return data;
}

export function normalizeDailyForecast(forecast: ForecastResponse): DailyForecastDay[] {
  const { daily } = forecast;
  return daily.time.slice(0, 7).map((dateStr, idx) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

    const dayName =
      idx === 0
        ? 'Today'
        : new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(utcDate);

    const shortDate = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(utcDate);

    return {
      date: dateStr,
      dayName,
      shortDate,
      isToday: idx === 0,
      weatherCode: daily.weather_code[idx] ?? 0,
      tempMax: daily.temperature_2m_max[idx] ?? 0,
      tempMin: daily.temperature_2m_min[idx] ?? 0,
      precipProbability: daily.precipitation_probability_max[idx] ?? 0,
      windSpeedMax: daily.wind_speed_10m_max[idx] ?? 0,
    };
  });
}

export function formatCityLocalDateTime(timezone: string): {
  dateLabel: string;
  timeLabel: string;
} {
  try {
    const now = new Date();
    const dateLabel = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: timezone,
    }).format(now);

    const timeLabel = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: timezone,
      timeZoneName: 'short',
    }).format(now);

    return { dateLabel, timeLabel };
  } catch {
    const now = new Date();
    return {
      dateLabel: now.toDateString(),
      timeLabel: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    };
  }
}
