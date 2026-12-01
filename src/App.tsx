import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, RotateCcw, X } from 'lucide-react';
import { CurrentWeatherPanel } from './components/CurrentWeatherPanel';
import { ForecastGrid } from './components/ForecastGrid';
import { PlanningRecommendations } from './components/PlanningRecommendations';
import { SearchHeader } from './components/SearchHeader';
import { WeatherSkeleton } from './components/WeatherSkeleton';
import { WeatherTrendsChart } from './components/WeatherTrendsChart';
import {
  CityNotFoundError,
  fetchForecast,
  normalizeDailyForecast,
  searchCities,
} from './services/openMeteo';
import { ForecastResponse, GeocodingResult } from './types/weather';
import { generatePlanningRecommendations } from './utils/recommendations';

type ErrorState =
  | { type: 'not_found'; message: string }
  | { type: 'network'; message: string; retryAction: () => void }
  | null;

export default function App() {
  const [query, setQuery] = useState('Chennai');
  const [activeCity, setActiveCity] = useState<GeocodingResult | null>(null);
  const [candidateCities, setCandidateCities] = useState<GeocodingResult[]>([]);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ErrorState>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const loadForecastForCity = useCallback(async (city: GeocodingResult) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchForecast(city.latitude, city.longitude, controller.signal);
      if (controller.signal.aborted) return;

      setActiveCity(city);
      setForecast(data);
      setSelectedDayIndex(0);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to retrieve forecast data. Please try again.';
      setError({
        type: 'network',
        message,
        retryAction: () => {
          void loadForecastForCity(city);
        },
      });
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  const searchAndLoadCity = useCallback(
    async (cityName: string) => {
      const trimmed = cityName.trim();
      if (!trimmed) return;

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setError(null);

      try {
        const matches = await searchCities(trimmed, controller.signal);
        if (controller.signal.aborted) return;

        setCandidateCities(matches);
        const primaryMatch = matches[0];
        const forecastData = await fetchForecast(
          primaryMatch.latitude,
          primaryMatch.longitude,
          controller.signal
        );
        if (controller.signal.aborted) return;

        setActiveCity(primaryMatch);
        setForecast(forecastData);
        setSelectedDayIndex(0);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;

        if (err instanceof CityNotFoundError) {
          setCandidateCities([]);
          setError({
            type: 'not_found',
            message: 'City not found. Please check the spelling and try another location.',
          });
        } else {
          const message =
            err instanceof Error
              ? err.message
              : 'Network error while fetching weather data. Please try again.';
          setError({
            type: 'network',
            message,
            retryAction: () => {
              void searchAndLoadCity(trimmed);
            },
          });
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  // Load Chennai by default on initial mount
  useEffect(() => {
    void searchAndLoadCity('Chennai');
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [searchAndLoadCity]);

  const handleSelectPreset = (presetCity: string) => {
    setQuery(presetCity);
    void searchAndLoadCity(presetCity);
  };

  const handleSelectCandidate = (candidate: GeocodingResult) => {
    setQuery(candidate.name);
    void loadForecastForCity(candidate);
  };

  const handleRefresh = () => {
    if (activeCity) {
      void loadForecastForCity(activeCity);
    } else if (query.trim()) {
      void searchAndLoadCity(query.trim());
    }
  };

  const dailyForecast = useMemo(
    () => (forecast ? normalizeDailyForecast(forecast) : []),
    [forecast]
  );

  const recommendations = useMemo(() => {
    if (!forecast || dailyForecast.length === 0) return [];
    return generatePlanningRecommendations(forecast.current, dailyForecast);
  }, [forecast, dailyForecast]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <SearchHeader
        query={query}
        onQueryChange={setQuery}
        onSearchSubmit={searchAndLoadCity}
        onSelectPreset={handleSelectPreset}
        onRefresh={handleRefresh}
        isLoading={isLoading}
        activeCity={activeCity}
        candidateCities={candidateCities}
        onSelectCandidate={handleSelectCandidate}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className={`mb-6 flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
              error.type === 'not_found'
                ? 'border-amber-200 bg-amber-50 text-amber-950'
                : 'border-rose-200 bg-rose-50 text-rose-950'
            }`}
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  error.type === 'not_found' ? 'text-amber-600' : 'text-rose-600'
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold">
                  {error.type === 'not_found' ? 'Location Not Found' : 'Weather Service Unavailable'}
                </p>
                <p className="mt-0.5 text-sm opacity-90">{error.message}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              {error.type === 'network' && (
                <button
                  type="button"
                  onClick={error.retryAction}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-800 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Dismiss error banner"
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-black/5 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Loading or Data Content */}
        {isLoading && !forecast ? (
          <WeatherSkeleton />
        ) : isLoading && forecast ? (
          <div className="space-y-8 opacity-65 transition-opacity duration-150">
            {activeCity && (
              <CurrentWeatherPanel
                city={activeCity}
                current={forecast.current}
                today={dailyForecast[0]}
                timezone={forecast.timezone}
                timezoneAbbreviation={forecast.timezone_abbreviation}
              />
            )}
            <ForecastGrid
              days={dailyForecast}
              selectedIndex={selectedDayIndex}
              onSelectDay={setSelectedDayIndex}
            />
            <WeatherTrendsChart
              days={dailyForecast}
              selectedIndex={selectedDayIndex}
              onSelectDay={setSelectedDayIndex}
            />
            {activeCity && (
              <PlanningRecommendations
                recommendations={recommendations}
                cityName={activeCity.name}
              />
            )}
          </div>
        ) : forecast && activeCity ? (
          <div className="space-y-8">
            <CurrentWeatherPanel
              city={activeCity}
              current={forecast.current}
              today={dailyForecast[0]}
              timezone={forecast.timezone}
              timezoneAbbreviation={forecast.timezone_abbreviation}
            />

            <ForecastGrid
              days={dailyForecast}
              selectedIndex={selectedDayIndex}
              onSelectDay={setSelectedDayIndex}
            />

            <WeatherTrendsChart
              days={dailyForecast}
              selectedIndex={selectedDayIndex}
              onSelectDay={setSelectedDayIndex}
            />

            <PlanningRecommendations
              recommendations={recommendations}
              cityName={activeCity.name}
            />
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              No Weather Data Loaded
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Search for a city above or load the default location to view current conditions and the 7-day forecast.
            </p>
            <button
              type="button"
              onClick={() => handleSelectPreset('Chennai')}
              className="mt-5 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              Load Chennai Forecast
            </button>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>ClimaScope Weather Intelligence</p>
          <p>
            Meteorological data provided by{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-slate-700 underline underline-offset-2 hover:text-slate-900"
            >
              Open-Meteo
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
