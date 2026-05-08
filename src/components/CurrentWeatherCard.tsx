import React from 'react';
import { motion } from 'framer-motion';
import { Wind, Droplets, Eye, Gauge, Sunrise, Sunset, ArrowUp, ArrowDown } from 'lucide-react';
import type { CurrentWeather, TemperatureUnit, WeatherTheme } from '../types/weather';
import { formatTemp, formatTime, getWindDirection, getWeatherEmoji, getThemeCardBg, capitalizeWords } from '../utils/weatherUtils';

interface Props {
  weather: CurrentWeather;
  unit: TemperatureUnit;
  theme: WeatherTheme;
  isDay: boolean;
}

const StatItem: React.FC<{ icon: React.ReactNode; label: string; value: string; cardBg: string }> = ({
  icon, label, value, cardBg
}) => (
  <div className={`flex flex-col gap-1.5 rounded-2xl border backdrop-blur-sm p-4 ${cardBg}`}>
    <div className="flex items-center gap-2 opacity-70">
      {icon}
      <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
    </div>
    <div className="text-xl font-bold">{value}</div>
  </div>
);

const CurrentWeatherCard: React.FC<Props> = ({ weather, unit, theme, isDay }) => {
  const cardBg = getThemeCardBg(theme);
  const emoji = getWeatherEmoji(weather.weather[0], isDay);
  const tz = weather.timezone;

  const visibilityKm = (weather.visibility / 1000).toFixed(1);
  const windDir = getWindDirection(weather.wind.deg);
  const windSpeed = unit === 'metric'
    ? `${Math.round(weather.wind.speed)} m/s`
    : `${Math.round(weather.wind.speed)} mph`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="text-white"
    >
      {/* Main temp display */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
        <motion.div
          animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="text-8xl select-none drop-shadow-lg"
        >
          {emoji}
        </motion.div>

        <div className="flex-1">
          <div className="flex items-start gap-4">
            <div>
              <motion.div
                key={weather.main.temp}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-7xl sm:text-8xl font-thin tracking-tighter leading-none"
              >
                {Math.round(weather.main.temp)}°
              </motion.div>
              <div className="text-xl font-light opacity-80 mt-1">
                {unit === 'metric' ? 'Celsius' : 'Fahrenheit'}
              </div>
            </div>
            <div className="flex flex-col gap-1 mt-2 opacity-70">
              <div className="flex items-center gap-1 text-sm">
                <ArrowUp className="w-3 h-3" />
                {Math.round(weather.main.temp_max)}°
              </div>
              <div className="flex items-center gap-1 text-sm">
                <ArrowDown className="w-3 h-3" />
                {Math.round(weather.main.temp_min)}°
              </div>
            </div>
          </div>

          <div className="mt-3">
            <div className="text-2xl font-semibold">
              {capitalizeWords(weather.weather[0].description)}
            </div>
            <div className="text-lg opacity-70 mt-1">
              Feels like {formatTemp(weather.main.feels_like, unit)}
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <StatItem
          icon={<Wind className="w-4 h-4" />}
          label="Wind"
          value={`${windSpeed} ${windDir}`}
          cardBg={cardBg}
        />
        <StatItem
          icon={<Droplets className="w-4 h-4" />}
          label="Humidity"
          value={`${weather.main.humidity}%`}
          cardBg={cardBg}
        />
        <StatItem
          icon={<Eye className="w-4 h-4" />}
          label="Visibility"
          value={`${visibilityKm} km`}
          cardBg={cardBg}
        />
        <StatItem
          icon={<Gauge className="w-4 h-4" />}
          label="Pressure"
          value={`${weather.main.pressure} hPa`}
          cardBg={cardBg}
        />
        <StatItem
          icon={<Sunrise className="w-4 h-4" />}
          label="Sunrise"
          value={formatTime(weather.sys.sunrise, tz)}
          cardBg={cardBg}
        />
        <StatItem
          icon={<Sunset className="w-4 h-4" />}
          label="Sunset"
          value={formatTime(weather.sys.sunset, tz)}
          cardBg={cardBg}
        />
      </div>

      {/* Cloud cover bar */}
      <div className={`rounded-2xl border backdrop-blur-sm p-4 ${cardBg}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium opacity-70 uppercase tracking-wider">Cloud Cover</span>
          <span className="text-sm font-bold">{weather.clouds.all}%</span>
        </div>
        <div className="w-full bg-white/20 rounded-full h-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${weather.clouds.all}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="bg-white/80 h-2 rounded-full"
          />
        </div>
      </div>
    </motion.div>
  );
};

export default CurrentWeatherCard;
