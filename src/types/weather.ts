export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  country_code?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
  population?: number;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

export interface CurrentWeather {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  weather_code: number;
  wind_speed_10m: number;
}

export interface DailyForecastRaw {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_probability_max: (number | null)[];
  wind_speed_10m_max: number[];
}

export interface ForecastResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  utc_offset_seconds: number;
  current: CurrentWeather;
  daily: DailyForecastRaw;
}

export interface DailyForecastDay {
  date: string;
  dayName: string;
  shortDate: string;
  isToday: boolean;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipProbability: number;
  windSpeedMax: number;
}

export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'showers'
  | 'thunderstorm';

export interface WeatherInterpretation {
  label: string;
  shortLabel: string;
  category: WeatherCategory;
}

export type AdvisorySeverity = 'advisory' | 'caution' | 'optimal' | 'info';

export type AdvisoryIconType = 'sun' | 'umbrella' | 'wind' | 'compass' | 'thermometer' | 'droplets';

export interface PlanningRecommendation {
  id: string;
  title: string;
  categoryLabel: string;
  detail: string;
  severity: AdvisorySeverity;
  icon: AdvisoryIconType;
  metricBadge: string;
}
