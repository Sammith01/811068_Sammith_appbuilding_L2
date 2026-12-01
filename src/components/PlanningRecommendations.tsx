import { Compass, Droplets, Sun, Thermometer, Umbrella, Wind } from 'lucide-react';
import { AdvisoryIconType, AdvisorySeverity, PlanningRecommendation } from '../types/weather';

interface PlanningRecommendationsProps {
  recommendations: PlanningRecommendation[];
  cityName: string;
}

function renderAdvisoryIcon(icon: AdvisoryIconType, severity: AdvisorySeverity) {
  const colorClass =
    severity === 'caution'
      ? 'text-amber-600'
      : severity === 'advisory'
      ? 'text-blue-600'
      : severity === 'optimal'
      ? 'text-emerald-600'
      : 'text-slate-600';

  const baseClass = `h-5 w-5 shrink-0 ${colorClass}`;

  switch (icon) {
    case 'sun':
      return <Sun className={baseClass} aria-hidden="true" />;
    case 'umbrella':
      return <Umbrella className={baseClass} aria-hidden="true" />;
    case 'wind':
      return <Wind className={baseClass} aria-hidden="true" />;
    case 'droplets':
      return <Droplets className={baseClass} aria-hidden="true" />;
    case 'thermometer':
      return <Thermometer className={baseClass} aria-hidden="true" />;
    case 'compass':
    default:
      return <Compass className={baseClass} aria-hidden="true" />;
  }
}

export function PlanningRecommendations({
  recommendations,
  cityName,
}: PlanningRecommendationsProps) {
  return (
    <section id="planning" aria-label="Smart Planning Recommendations" className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="font-display text-xl font-semibold tracking-tight text-slate-900">
          Smart Daily Planning Advisories
        </h2>
        <p className="text-xs text-slate-500">
          Rule-based guidance derived from live and 7-day conditions in {cityName}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {recommendations.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                    {renderAdvisoryIcon(item.icon, item.severity)}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">{item.categoryLabel}</p>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <span className="font-mono text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap shrink-0">
                  {item.metricBadge}
                </span>
              </div>

              <p className="mt-3.5 text-sm leading-relaxed text-slate-600">{item.detail}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
