import { DailyForecastDay } from '../types/weather';
import { interpretWeatherCode } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastGridProps {
  days: DailyForecastDay[];
  selectedIndex: number;
  onSelectDay: (index: number) => void;
}

export function ForecastGrid({ days, selectedIndex, onSelectDay }: ForecastGridProps) {
  // Compute weekly min & max bounds for proportional temperature range bar
  const weekMin = Math.min(...days.map((d) => d.tempMin));
  const weekMax = Math.max(...days.map((d) => d.tempMax));
  const tempSpan = Math.max(weekMax - weekMin, 1);

  return (
    <section id="forecast" aria-label="7-Day Forecast" className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="font-display text-xl font-semibold tracking-tight text-slate-900">
          7-Day Daily Forecast
        </h2>
        <p className="text-xs text-slate-500">
          Select any day to inspect corresponding trends in the chart below
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {days.map((day, idx) => {
          const condition = interpretWeatherCode(day.weatherCode);
          const isSelected = selectedIndex === idx;
          const leftPct = ((day.tempMin - weekMin) / tempSpan) * 100;
          const widthPct = Math.max(((day.tempMax - day.tempMin) / tempSpan) * 100, 8);

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDay(idx)}
              aria-pressed={isSelected}
              className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/50'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
              }`}
            >
              {/* Day & Date Header */}
              <div className="w-full">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-slate-900">
                    {day.dayName}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {day.shortDate}
                  </span>
                </div>

                {/* Icon & Condition */}
                <div className="mt-3.5 flex items-center gap-2.5 lg:flex-col lg:items-start lg:gap-2">
                  <WeatherIcon code={day.weatherCode} isDay={1} className="h-7 w-7 shrink-0" />
                  <span className="text-xs font-medium text-slate-700 line-clamp-2 min-h-[2rem]">
                    {condition.label}
                  </span>
                </div>
              </div>

              {/* Temps & Precip */}
              <div className="mt-4 w-full space-y-2.5">
                {/* Visual Min/Max Range Bar */}
                <div
                  className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                  aria-hidden="true"
                >
                  <div
                    className="absolute top-0 h-full rounded-full bg-gradient-to-r from-sky-500 to-amber-500"
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  />
                </div>

                <div className="flex items-baseline justify-between font-mono text-sm tabular-nums">
                  <span className="font-semibold text-slate-900">
                    {Math.round(day.tempMax)}°
                  </span>
                  <span className="text-slate-400">/</span>
                  <span className="text-slate-500">{Math.round(day.tempMin)}°</span>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                  <span>Rain Prob.</span>
                  <span
                    className={`font-mono font-medium tabular-nums ${
                      day.precipProbability > 50 ? 'text-blue-700' : 'text-slate-700'
                    }`}
                  >
                    {day.precipProbability}%
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
