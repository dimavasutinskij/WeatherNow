import type { WeatherCondition, WeatherTheme, DailyForecast, ForecastItem } from '../types/weather';

export function getWeatherTheme(condition: WeatherCondition, isDay: boolean): WeatherTheme {
  const id = condition.id;
  if (id >= 200 && id < 300) return 'stormy';
  if (id >= 300 && id < 600) return 'rainy';
  if (id >= 600 && id < 700) return 'snowy';
  if (id >= 700 && id < 800) return 'foggy';
  if (id === 800) return isDay ? 'clear-day' : 'clear-night';
  if (id > 800) return 'cloudy';
  return 'default';
}

export function isDaytime(sunrise: number, sunset: number, current: number): boolean {
  return current > sunrise && current < sunset;
}

export function getThemeGradient(theme: WeatherTheme): string {
  switch (theme) {
    case 'clear-day':
      return 'from-sky-400 via-blue-500 to-indigo-600';
    case 'clear-night':
      return 'from-indigo-950 via-blue-950 to-slate-900';
    case 'cloudy':
      return 'from-slate-500 via-slate-600 to-slate-700';
    case 'rainy':
      return 'from-slate-700 via-blue-900 to-slate-800';
    case 'snowy':
      return 'from-blue-100 via-slate-300 to-blue-200';
    case 'stormy':
      return 'from-gray-800 via-slate-900 to-gray-900';
    case 'foggy':
      return 'from-gray-400 via-slate-500 to-gray-500';
    default:
      return 'from-blue-500 via-indigo-600 to-purple-700';
  }
}

export function getThemeCardBg(theme: WeatherTheme): string {
  switch (theme) {
    case 'clear-day':
      return 'bg-white/20 border-white/30';
    case 'clear-night':
      return 'bg-white/10 border-white/20';
    case 'cloudy':
      return 'bg-white/15 border-white/25';
    case 'rainy':
      return 'bg-blue-900/30 border-blue-400/30';
    case 'snowy':
      return 'bg-white/40 border-white/60';
    case 'stormy':
      return 'bg-gray-900/40 border-gray-500/30';
    case 'foggy':
      return 'bg-white/20 border-white/30';
    default:
      return 'bg-white/20 border-white/30';
  }
}

export function getWindDirection(deg: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[Math.round(deg / 45) % 8];
}

export function formatTemp(temp: number, unit: 'metric' | 'imperial'): string {
  return `${Math.round(temp)}°${unit === 'metric' ? 'C' : 'F'}`;
}

export function formatTime(timestamp: number, timezone: number): string {
  const date = new Date((timestamp + timezone) * 1000);
  const hours = date.getUTCHours().toString().padStart(2, '0');
  const minutes = date.getUTCMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function getWeatherEmoji(condition: WeatherCondition, isDay: boolean): string {
  const id = condition.id;
  if (id >= 200 && id < 300) return '⛈️';
  if (id >= 300 && id < 400) return '🌦️';
  if (id >= 500 && id < 510) return '🌧️';
  if (id === 511) return '🌨️';
  if (id >= 520 && id < 600) return '🌧️';
  if (id >= 600 && id < 700) return '❄️';
  if (id >= 700 && id < 800) return '🌫️';
  if (id === 800) return isDay ? '☀️' : '🌙';
  if (id === 801) return isDay ? '🌤️' : '🌙';
  if (id === 802) return '⛅';
  if (id >= 803) return '☁️';
  return '🌡️';
}

export function groupForecastByDay(items: ForecastItem[]): DailyForecast[] {
  const groups: Record<string, ForecastItem[]> = {};

  items.forEach((item) => {
    const date = item.dt_txt.split(' ')[0];
    if (!groups[date]) groups[date] = [];
    groups[date].push(item);
  });

  return Object.entries(groups)
    .slice(0, 7)
    .map(([dateStr, dayItems]) => {
      const pops = dayItems.map((i) => i.pop);
      const dominantItem = dayItems[Math.floor(dayItems.length / 2)] || dayItems[0];

      return {
        date: new Date(dateStr + 'T12:00:00'),
        tempMin: Math.min(...dayItems.map((i) => i.main.temp_min)),
        tempMax: Math.max(...dayItems.map((i) => i.main.temp_max)),
        weather: dominantItem.weather[0],
        humidity: Math.round(dayItems.reduce((a, b) => a + b.main.humidity, 0) / dayItems.length),
        windSpeed: Math.round(dayItems.reduce((a, b) => a + b.wind.speed, 0) / dayItems.length),
        pop: Math.max(...pops),
        items: dayItems,
      };
    });
}

export function getUVIndexLabel(uvi: number): { label: string; color: string } {
  if (uvi <= 2) return { label: 'Low', color: 'text-green-400' };
  if (uvi <= 5) return { label: 'Moderate', color: 'text-yellow-400' };
  if (uvi <= 7) return { label: 'High', color: 'text-orange-400' };
  if (uvi <= 10) return { label: 'Very High', color: 'text-red-400' };
  return { label: 'Extreme', color: 'text-purple-400' };
}

export function getAQILabel(aqi: number): { label: string; color: string } {
  switch (aqi) {
    case 1: return { label: 'Good', color: 'text-green-400' };
    case 2: return { label: 'Fair', color: 'text-yellow-400' };
    case 3: return { label: 'Moderate', color: 'text-orange-400' };
    case 4: return { label: 'Poor', color: 'text-red-400' };
    case 5: return { label: 'Very Poor', color: 'text-purple-400' };
    default: return { label: 'Unknown', color: 'text-gray-400' };
  }
}

export function capitalizeWords(str: string): string {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}
