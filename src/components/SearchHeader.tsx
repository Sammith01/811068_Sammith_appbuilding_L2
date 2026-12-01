import { FormEvent } from 'react';
import { MapPin, RefreshCw, Search } from 'lucide-react';
import { GeocodingResult } from '../types/weather';
import { formatCoordinates } from '../utils/weatherCodes';

export const PRESET_CITIES = ['Chennai', 'London', 'Tokyo', 'New York'] as const;

interface SearchHeaderProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearchSubmit: (city: string) => void;
  onSelectPreset: (city: string) => void;
  onRefresh: () => void;
  isLoading: boolean;
  activeCity: GeocodingResult | null;
  candidateCities: GeocodingResult[];
  onSelectCandidate: (city: GeocodingResult) => void;
}

export function SearchHeader({
  query,
  onQueryChange,
  onSearchSubmit,
  onSelectPreset,
  onRefresh,
  isLoading,
  activeCity,
  candidateCities,
  onSelectCandidate,
}: SearchHeaderProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearchSubmit(query.trim());
    }
  };

  return (
    <>
      {/* Top Bar: Clean 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#overview"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
          >
            ClimaScope
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#forecast"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              7-Day Outlook
            </a>
            <a
              href="#trends"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Trends
            </a>
            <a
              href="#planning"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Planning
            </a>
          </nav>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading || !activeCity}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh Data</span>
          </button>
        </div>
      </header>

      {/* Search & Preset Toolbar */}
      <section aria-label="City Search" className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <form onSubmit={handleSubmit} className="flex w-full max-w-xl items-center gap-2.5">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <label htmlFor="city-search-input" className="sr-only">
                  Search city name
                </label>
                <input
                  id="city-search-input"
                  type="text"
                  value={query}
                  onChange={(e) => onQueryChange(e.target.value)}
                  placeholder="Search any city worldwide (e.g., Chennai, Zurich, Austin)..."
                  className="h-11 w-full rounded-lg border border-slate-300 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="h-11 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Search
              </button>
            </form>

            {/* Quick-select presets */}
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Preset cities">
              <span className="mr-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
                Quick Select:
              </span>
              {PRESET_CITIES.map((preset) => {
                const isSelected =
                  activeCity?.name.toLowerCase() === preset.toLowerCase();
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onSelectPreset(preset)}
                    disabled={isLoading}
                    className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Multi-match disambiguation selector */}
          {candidateCities.length > 1 && (
            <div className="mt-4 border-t border-slate-100 pt-3.5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-medium text-slate-500">
                  {candidateCities.length} matching locations found — select region:
                </p>
              </div>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {candidateCities.map((candidate) => {
                  const isActive = activeCity?.id === candidate.id;
                  const regionText = [candidate.admin1, candidate.country]
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <button
                      key={candidate.id}
                      type="button"
                      onClick={() => onSelectCandidate(candidate)}
                      className={`flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isActive
                          ? 'border-blue-600 bg-blue-50/70 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex w-full items-center gap-1.5 text-xs font-semibold text-slate-900 truncate">
                        <MapPin
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isActive ? 'text-blue-600' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{candidate.name}</span>
                      </span>
                      <span className="mt-0.5 w-full truncate text-[11px] text-slate-500">
                        {regionText}
                      </span>
                      <span className="mt-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
                        {formatCoordinates(candidate.latitude, candidate.longitude)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
