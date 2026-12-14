import { Cloud, CloudFog, CloudRain, CloudSnow, Sun } from 'lucide-react';
import { describeWeatherCode } from '../services/weather';

interface WeatherIconProps {
  code: number;
  className?: string;
}

export function WeatherIcon({ code, className = 'w-5 h-5' }: WeatherIconProps) {
  const { tone } = describeWeatherCode(code);
  switch (tone) {
    case 'sun':
      return <Sun className={`${className} text-amber-500`} />;
    case 'snow':
      return <CloudSnow className={`${className} text-sky-600`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-500`} />;
    case 'rain':
      return <CloudRain className={`${className} text-blue-600`} />;
    default:
      return <Cloud className={`${className} text-slate-500`} />;
  }
}
