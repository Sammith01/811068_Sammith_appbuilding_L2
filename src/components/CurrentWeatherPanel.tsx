import { CloudRain, Droplets, Thermometer, Wind } from 'lucide-react';
import { CurrentWeather, DailyForecastDay, GeocodingResult } from '../types/weather';
import { formatCityLocalDateTime } from '../services/openMeteo';
import { formatCoordinates, interpretWeatherCode } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherPanelProps {
  city: GeocodingResult;
  current: CurrentWeather;
  today?: DailyForecastDay;
  timezone: string;
  timezoneAbbreviation: string;
}

export function CurrentWeatherPanel({
  city,
  current,
  today,
  timezone,
  timezoneAbbreviation,
}: CurrentWeatherPanelProps) {
  const condition = interpretWeatherCode(current.weather_code);
  const { dateLabel, timeLabel } = formatCityLocalDateTime(timezone);
  const locationSubtitle = [city.admin1, city.country].filter(Boolean).join(' · ');

  return (
    <section
      id="overview"
      aria-label="Current Weather Conditions"
      className="rounded-xl border border-slate-200 bg-white"
    >
      {/* Top Location & Primary Temperature Split */}
      <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
            <span>{dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700">{timeLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {formatCoordinates(city.latitude, city.longitude)}
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl text-balance">
            {city.name}
          </h1>

          <p className="text-sm text-slate-600">
            {locationSubtitle}
            <span className="mx-2 text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-xs text-slate-500">
              {timezone} ({timezoneAbbreviation})
            </span>
          </p>
        </div>

        {/* Hero Temperature & Condition */}
        <div className="flex items-center gap-5 sm:gap-6">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-50 border border-slate-200 sm:h-20 sm:w-20">
            <WeatherIcon
              code={current.weather_code}
              isDay={current.is_day}
              className="h-9 w-9 sm:h-11 sm:w-11"
            />
          </div>

          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-5xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-6xl">
                {Math.round(current.temperature_2m)}
              </span>
              <span className="font-mono text-2xl font-medium text-slate-400">°C</span>
            </div>
            <p className="mt-1 text-base font-medium text-slate-800">{condition.label}</p>
            {today && (
              <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                High {Math.round(today.tempMax)}°C · Low {Math.round(today.tempMin)}°C
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 4-Column Telemetry Metrics Strip */}
      <div className="grid grid-cols-2 divide-y divide-slate-200 border-t border-slate-200 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-5 sm:px-6">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Thermometer className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Feels Like</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {current.apparent_temperature.toFixed(1)}
            <span className="ml-1 text-xs font-normal text-slate-500">°C</span>
          </p>
        </div>

        <div className="border-l border-slate-200 p-5 sm:border-l-0 sm:px-6">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Droplets className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Humidity</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {current.relative_humidity_2m}
            <span className="ml-1 text-xs font-normal text-slate-500">%</span>
          </p>
        </div>

        <div className="p-5 sm:px-6">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Wind className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Wind Speed</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {current.wind_speed_10m.toFixed(1)}
            <span className="ml-1 text-xs font-normal text-slate-500">km/h</span>
          </p>
        </div>

        <div className="border-l border-slate-200 p-5 sm:border-l-0 sm:px-6">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <CloudRain className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Precipitation</span>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {current.precipitation.toFixed(1)}
            <span className="ml-1 text-xs font-normal text-slate-500">mm</span>
          </p>
        </div>
      </div>
    </section>
  );
}
