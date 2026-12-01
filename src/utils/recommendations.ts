import { CurrentWeather, DailyForecastDay, PlanningRecommendation } from '../types/weather';
import { interpretWeatherCode } from './weatherCodes';

export function generatePlanningRecommendations(
  current: CurrentWeather,
  daily: DailyForecastDay[]
): PlanningRecommendation[] {
  const recommendations: PlanningRecommendation[] = [];
  const today = daily[0];
  const peakTemp = today ? Math.max(current.temperature_2m, today.tempMax) : current.temperature_2m;
  const minTemp = today ? today.tempMin : current.temperature_2m;
  const maxPrecipProb = today ? today.precipProbability : 0;
  const peakWind = today ? Math.max(current.wind_speed_10m, today.windSpeedMax) : current.wind_speed_10m;
  const condition = interpretWeatherCode(current.weather_code);

  // 1. Heat / Sun / Hydration rule
  if (peakTemp > 32) {
    recommendations.push({
      id: 'heat-hydration',
      title: 'Hydration & Sun Protection',
      categoryLabel: 'Thermal Advisory',
      detail: `Daytime temperatures reach ${Math.round(peakTemp)}°C (feels like ${Math.round(
        current.apparent_temperature
      )}°C). Carry water, apply broad-spectrum SPF, and shift strenuous outdoor activity to early morning or post-sunset.`,
      severity: 'caution',
      icon: 'sun',
      metricBadge: `Peak ${Math.round(peakTemp)}°C`,
    });
  } else if (minTemp < 12) {
    recommendations.push({
      id: 'cool-layering',
      title: 'Layered Cold-Weather Attire',
      categoryLabel: 'Thermal Advisory',
      detail: `Temperatures dip to ${Math.round(minTemp)}°C with a current feels-like reading of ${Math.round(
        current.apparent_temperature
      )}°C. Wear an insulated outer layer for morning and evening commutes.`,
      severity: 'info',
      icon: 'thermometer',
      metricBadge: `Low ${Math.round(minTemp)}°C`,
    });
  }

  // 2. Precipitation / Indoor Backup rule
  if (maxPrecipProb > 50 || current.precipitation > 0.2) {
    const rainyUpcomingDays = daily.slice(1).filter((d) => d.precipProbability > 50);
    const followUp =
      rainyUpcomingDays.length > 0
        ? ` Expect elevated rain chances again on ${rainyUpcomingDays
            .slice(0, 2)
            .map((d) => d.dayName)
            .join(' & ')}.`
        : '';
    recommendations.push({
      id: 'rain-umbrella',
      title: 'Umbrella & Indoor Backup Plan',
      categoryLabel: 'Precipitation Alert',
      detail: `Precipitation probability peaks at ${maxPrecipProb}% today (${current.precipitation.toFixed(
        1
      )} mm currently recorded). Keep waterproof gear handy and arrange indoor alternatives for outdoor events.${followUp}`,
      severity: 'advisory',
      icon: 'umbrella',
      metricBadge: `${maxPrecipProb}% Chance`,
    });
  }

  // 3. Wind Advisory rule
  if (peakWind > 25) {
    recommendations.push({
      id: 'wind-advisory',
      title: 'Gusty Wind Caution',
      categoryLabel: 'Wind Advisory',
      detail: `Sustained gusts up to ${Math.round(
        peakWind
      )} km/h are forecast today. Secure lightweight outdoor items and allow extra margin when cycling or driving exposed routes.`,
      severity: 'caution',
      icon: 'wind',
      metricBadge: `Up to ${Math.round(peakWind)} km/h`,
    });
  }

  // 4. High Humidity comfort rule
  if (current.relative_humidity_2m >= 78 && current.temperature_2m >= 24) {
    recommendations.push({
      id: 'humidity-comfort',
      title: 'High Humidity & Moisture Load',
      categoryLabel: 'Comfort Index',
      detail: `Relative humidity is ${current.relative_humidity_2m}%, elevating perceived warmth to ${Math.round(
        current.apparent_temperature
      )}°C. Opt for breathable fabrics and schedule ventilated indoor breaks.`,
      severity: 'info',
      icon: 'droplets',
      metricBadge: `${current.relative_humidity_2m}% RH`,
    });
  }

  // 5. Ideal Outdoor Activity Window (today or best upcoming day)
  const isTodayIdeal =
    peakTemp >= 16 &&
    peakTemp <= 31 &&
    maxPrecipProb <= 30 &&
    peakWind <= 25 &&
    condition.category !== 'thunderstorm' &&
    condition.category !== 'rain';

  if (isTodayIdeal) {
    recommendations.push({
      id: 'outdoor-window-today',
      title: 'Ideal Outdoor Activity Window',
      categoryLabel: 'Optimal Conditions',
      detail: `Favorable ${condition.label.toLowerCase()} conditions (${Math.round(
        current.temperature_2m
      )}°C, ${maxPrecipProb}% rain chance, ${Math.round(
        current.wind_speed_10m
      )} km/h breeze) make today well-suited for outdoor errands, walking, or transit.`,
      severity: 'optimal',
      icon: 'compass',
      metricBadge: 'Favorable Today',
    });
  } else {
    // Find best upcoming day in the 7-day forecast
    const upcomingIdeal = daily.slice(1).find(
      (d) =>
        d.tempMax >= 16 &&
        d.tempMax <= 32 &&
        d.precipProbability <= 30 &&
        d.windSpeedMax <= 25
    );

    if (upcomingIdeal) {
      recommendations.push({
        id: 'outdoor-window-upcoming',
        title: `Best Upcoming Window: ${upcomingIdeal.dayName}`,
        categoryLabel: '7-Day Outlook',
        detail: `${upcomingIdeal.dayName} (${upcomingIdeal.shortDate}) offers the clearest window for outdoor scheduling, with highs near ${Math.round(
          upcomingIdeal.tempMax
        )}°C and only ${upcomingIdeal.precipProbability}% precipitation risk.`,
        severity: 'optimal',
        icon: 'compass',
        metricBadge: `${upcomingIdeal.shortDate} · ${Math.round(upcomingIdeal.tempMax)}°C`,
      });
    } else if (recommendations.length < 3) {
      recommendations.push({
        id: 'general-planning',
        title: 'Moderate Planning Conditions',
        categoryLabel: 'Daily Guidance',
        detail: `Expect ${condition.label.toLowerCase()} with temperatures spanning ${Math.round(
          minTemp
        )}°C to ${Math.round(peakTemp)}°C. Monitor short-term shifts before committing to all-day outdoor plans.`,
        severity: 'info',
        icon: 'compass',
        metricBadge: `${Math.round(minTemp)}°–${Math.round(peakTemp)}°C`,
      });
    }
  }

  // Ensure at least 2 clear recommendations are always returned
  if (recommendations.length === 1) {
    recommendations.push({
      id: 'baseline-outlook',
      title: 'Steady Atmospheric Outlook',
      categoryLabel: 'Daily Guidance',
      detail: `Humidity holds at ${current.relative_humidity_2m}% with winds near ${Math.round(
        current.wind_speed_10m
      )} km/h. Standard commuter and daily routines require no special weather adjustments.`,
      severity: 'info',
      icon: 'thermometer',
      metricBadge: `${current.relative_humidity_2m}% RH`,
    });
  }

  return recommendations;
}
