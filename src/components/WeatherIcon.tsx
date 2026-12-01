import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { interpretWeatherCode } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  isDay?: number;
  className?: string;
}

export function WeatherIcon({ code, isDay = 1, className = 'w-6 h-6' }: WeatherIconProps) {
  const { category } = interpretWeatherCode(code);
  const daytime = isDay === 1;

  switch (category) {
    case 'clear':
      return daytime ? (
        <Sun className={`${className} text-amber-500`} aria-hidden="true" />
      ) : (
        <Moon className={`${className} text-slate-600`} aria-hidden="true" />
      );
    case 'partly-cloudy':
      return daytime ? (
        <CloudSun className={`${className} text-amber-500`} aria-hidden="true" />
      ) : (
        <CloudMoon className={`${className} text-slate-500`} aria-hidden="true" />
      );
    case 'cloudy':
      return <Cloud className={`${className} text-slate-500`} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-500`} aria-hidden="true" />;
    case 'rain':
    case 'showers':
      return <CloudRain className={`${className} text-blue-600`} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow className={`${className} text-cyan-500`} aria-hidden="true" />;
    case 'thunderstorm':
      return <CloudLightning className={`${className} text-indigo-600`} aria-hidden="true" />;
    default:
      return <Cloud className={`${className} text-slate-500`} aria-hidden="true" />;
  }
}
