import { useState } from 'react';
import { DailyForecastDay } from '../types/weather';
import { interpretWeatherCode } from '../utils/weatherCodes';

type ChartMode = 'combined' | 'temperature' | 'precipitation';

interface WeatherTrendsChartProps {
  days: DailyForecastDay[];
  selectedIndex: number;
  onSelectDay: (index: number) => void;
}

interface Point {
  x: number;
  y: number;
}

function buildSmoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cpX = ((p0.x + p1.x) / 2).toFixed(1);
    path += ` C ${cpX} ${p0.y.toFixed(1)}, ${cpX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return path;
}

function buildThermalBandPath(maxPts: Point[], minPts: Point[]): string {
  if (maxPts.length < 2 || minPts.length < 2) return '';
  const topPath = buildSmoothPath(maxPts);
  const reversedMin = [...minPts].reverse();

  let bottomPath = ` L ${reversedMin[0].x.toFixed(1)} ${reversedMin[0].y.toFixed(1)}`;
  for (let i = 0; i < reversedMin.length - 1; i++) {
    const p0 = reversedMin[i];
    const p1 = reversedMin[i + 1];
    const cpX = ((p0.x + p1.x) / 2).toFixed(1);
    bottomPath += ` C ${cpX} ${p0.y.toFixed(1)}, ${cpX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return `${topPath}${bottomPath} Z`;
}

export function WeatherTrendsChart({
  days,
  selectedIndex,
  onSelectDay,
}: WeatherTrendsChartProps) {
  const [mode, setMode] = useState<ChartMode>('combined');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const activeIdx = hoveredIndex !== null ? hoveredIndex : selectedIndex;
  const activeDay = days[activeIdx] ?? days[0];

  // SVG coordinate system
  const width = 760;
  const height = 290;
  const pad = { top: 28, right: 54, bottom: 44, left: 50 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const rawMin = Math.min(...days.map((d) => d.tempMin));
  const rawMax = Math.max(...days.map((d) => d.tempMax));
  const yMinTemp = Math.floor((rawMin - 2) / 2) * 2;
  const yMaxTemp = Math.ceil((rawMax + 2) / 2) * 2;
  const tempRange = Math.max(yMaxTemp - yMinTemp, 4);

  const xForIndex = (idx: number): number => {
    if (days.length <= 1) return pad.left + plotW / 2;
    return pad.left + (idx / (days.length - 1)) * plotW;
  };

  const yForTemp = (temp: number): number => {
    return pad.top + ((yMaxTemp - temp) / tempRange) * plotH;
  };

  const yForPrecip = (pct: number): number => {
    const clamped = Math.max(0, Math.min(100, pct));
    return pad.top + ((100 - clamped) / 100) * plotH;
  };

  const maxPoints: Point[] = days.map((d, i) => ({
    x: xForIndex(i),
    y: yForTemp(d.tempMax),
  }));

  const minPoints: Point[] = days.map((d, i) => ({
    x: xForIndex(i),
    y: yForTemp(d.tempMin),
  }));

  const maxLinePath = buildSmoothPath(maxPoints);
  const minLinePath = buildSmoothPath(minPoints);
  const bandPath = buildThermalBandPath(maxPoints, minPoints);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
    const tempVal = Math.round(yMinTemp + t * tempRange);
    const precipVal = Math.round(t * 100);
    const y = pad.top + (1 - t) * plotH;
    return { y, tempVal, precipVal };
  });

  const showTemp = mode === 'combined' || mode === 'temperature';
  const showPrecip = mode === 'combined' || mode === 'precipitation';

  return (
    <section
      id="trends"
      aria-label="7-Day Weather Trends Chart"
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      {/* Header & Interactive Filter Mode Control */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-slate-900">
            7-Day Temperature & Precipitation Trends
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Hover or click any day column to inspect daily temperature bounds and rain probability
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 sm:self-auto"
          role="group"
          aria-label="Chart metric view"
        >
          {(
            [
              { id: 'combined', label: 'All Metrics' },
              { id: 'temperature', label: 'Temperature' },
              { id: 'precipitation', label: 'Precipitation' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                mode === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inspected Day Telemetry Readout Bar */}
      {activeDay && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-display text-sm font-semibold text-slate-900">
              {activeDay.dayName}, {activeDay.shortDate}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-medium text-slate-700">
              {interpretWeatherCode(activeDay.weatherCode).label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-mono tabular-nums">
            <span className="text-slate-700">
              <span className="text-amber-600 font-semibold">Max</span>{' '}
              {activeDay.tempMax.toFixed(1)}°C
            </span>
            <span className="text-slate-700">
              <span className="text-sky-600 font-semibold">Min</span>{' '}
              {activeDay.tempMin.toFixed(1)}°C
            </span>
            <span className="text-slate-700">
              <span className="text-blue-600 font-semibold">Rain</span>{' '}
              {activeDay.precipProbability}%
            </span>
            <span className="text-slate-600">
              Wind {Math.round(activeDay.windSpeedMax)} km/h
            </span>
          </div>
        </div>
      )}

      {/* Responsive SVG Plot */}
      <div className="mt-4 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[540px] select-none"
          role="img"
          aria-label="7-day temperature max/min lines and precipitation probability bars"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="thermalEnvelope" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Axis Labels */}
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={pad.left}
                y1={tick.y}
                x2={width - pad.right}
                y2={tick.y}
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeDasharray={idx === 0 ? undefined : '3 3'}
              />
              {showTemp && (
                <text
                  x={pad.left - 10}
                  y={tick.y + 4}
                  textAnchor="end"
                  className="fill-slate-500 font-mono text-[11px]"
                >
                  {tick.tempVal}°
                </text>
              )}
              {showPrecip && (
                <text
                  x={width - pad.right + 10}
                  y={tick.y + 4}
                  textAnchor="start"
                  className="fill-blue-600/80 font-mono text-[11px]"
                >
                  {tick.precipVal}%
                </text>
              )}
            </g>
          ))}

          {/* Active Day Crosshair Highlight Band */}
          {days[activeIdx] && (
            <line
              x1={xForIndex(activeIdx)}
              y1={pad.top}
              x2={xForIndex(activeIdx)}
              y2={height - pad.bottom}
              stroke="#94A3B8"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
          )}

          {/* Precipitation Probability Bars */}
          {showPrecip &&
            days.map((day, idx) => {
              const cx = xForIndex(idx);
              const barW = 24;
              const barY = yForPrecip(day.precipProbability);
              const barH = Math.max(height - pad.bottom - barY, 0);
              const isHighlighted = idx === activeIdx;
              return (
                <g key={`bar-${day.date}`}>
                  <rect
                    x={cx - barW / 2}
                    y={barY}
                    width={barW}
                    height={barH}
                    rx={4}
                    fill={isHighlighted ? '#2563EB' : '#93C5FD'}
                    fillOpacity={mode === 'precipitation' ? (isHighlighted ? 0.85 : 0.55) : isHighlighted ? 0.45 : 0.28}
                  />
                  {mode === 'precipitation' && (
                    <text
                      x={cx}
                      y={Math.max(barY - 6, pad.top + 10)}
                      textAnchor="middle"
                      className="fill-blue-700 font-mono text-[11px] font-medium"
                    >
                      {day.precipProbability}%
                    </text>
                  )}
                </g>
              );
            })}

          {/* Temperature Envelope & Curves */}
          {showTemp && (
            <>
              <path d={bandPath} fill="url(#thermalEnvelope)" />
              <path
                d={minLinePath}
                fill="none"
                stroke="#0284C7"
                strokeWidth="2.25"
                strokeLinecap="round"
              />
              <path
                d={maxLinePath}
                fill="none"
                stroke="#D97706"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Data Points & Value Callouts */}
              {days.map((day, idx) => {
                const maxPt = maxPoints[idx];
                const minPt = minPoints[idx];
                const isHighlighted = idx === activeIdx;

                return (
                  <g key={`pts-${day.date}`}>
                    <circle
                      cx={maxPt.x}
                      cy={maxPt.y}
                      r={isHighlighted ? 5.5 : 3.5}
                      fill="#FFFFFF"
                      stroke="#D97706"
                      strokeWidth={isHighlighted ? 2.5 : 2}
                    />
                    <text
                      x={maxPt.x}
                      y={maxPt.y - 10}
                      textAnchor="middle"
                      className={`font-mono text-[11px] ${
                        isHighlighted ? 'fill-slate-900 font-semibold' : 'fill-amber-700'
                      }`}
                    >
                      {Math.round(day.tempMax)}°
                    </text>

                    <circle
                      cx={minPt.x}
                      cy={minPt.y}
                      r={isHighlighted ? 5.5 : 3.5}
                      fill="#FFFFFF"
                      stroke="#0284C7"
                      strokeWidth={isHighlighted ? 2.5 : 2}
                    />
                    <text
                      x={minPt.x}
                      y={minPt.y + 17}
                      textAnchor="middle"
                      className={`font-mono text-[11px] ${
                        isHighlighted ? 'fill-slate-900 font-semibold' : 'fill-sky-700'
                      }`}
                    >
                      {Math.round(day.tempMin)}°
                    </text>
                  </g>
                );
              })}
            </>
          )}

          {/* X-Axis Day Labels */}
          {days.map((day, idx) => {
            const cx = xForIndex(idx);
            const isHighlighted = idx === activeIdx;
            return (
              <g key={`xlabel-${day.date}`}>
                <text
                  x={cx}
                  y={height - 20}
                  textAnchor="middle"
                  className={`font-display text-[12px] ${
                    isHighlighted ? 'fill-slate-900 font-semibold' : 'fill-slate-600 font-medium'
                  }`}
                >
                  {day.dayName}
                </text>
                <text
                  x={cx}
                  y={height - 5}
                  textAnchor="middle"
                  className="fill-slate-400 font-mono text-[10px]"
                >
                  {day.shortDate}
                </text>
              </g>
            );
          })}

          {/* Invisible Interactive Column Targets for Smooth Hover/Click */}
          {days.map((day, idx) => {
            const colWidth = plotW / days.length;
            const xStart =
              idx === 0
                ? pad.left - 16
                : (xForIndex(idx - 1) + xForIndex(idx)) / 2;
            const xEnd =
              idx === days.length - 1
                ? width - pad.right + 16
                : (xForIndex(idx) + xForIndex(idx + 1)) / 2;
            return (
              <rect
                key={`hit-${day.date}`}
                x={xStart}
                y={pad.top}
                width={Math.max(xEnd - xStart, colWidth)}
                height={plotH + pad.bottom}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(idx)}
                onClick={() => onSelectDay(idx)}
              />
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-5">
          {showTemp && (
            <>
              <span className="inline-flex items-center gap-2">
                <span className="h-0.5 w-4 rounded bg-amber-600" aria-hidden="true" />
                <span>Daily Max (°C)</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-0.5 w-4 rounded bg-sky-600" aria-hidden="true" />
                <span>Daily Min (°C)</span>
              </span>
            </>
          )}
          {showPrecip && (
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-xs bg-blue-400" aria-hidden="true" />
              <span>Max Precipitation Probability (%)</span>
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] text-slate-400">Source: Open-Meteo Forecast</span>
      </div>
    </section>
  );
}
