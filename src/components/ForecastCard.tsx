import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplets, Wind, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import type { DailyForecast, TemperatureUnit, WeatherTheme, ForecastItem } from '../types/weather';
import { formatTemp, getWeatherEmoji, getThemeCardBg, capitalizeWords } from '../utils/weatherUtils';

interface Props {
  forecasts: DailyForecast[];
  unit: TemperatureUnit;
  theme: WeatherTheme;
}

interface HourlyRowProps {
  items: ForecastItem[];
  unit: TemperatureUnit;
  cardBg: string;
}

const HourlyRow: React.FC<HourlyRowProps> = ({ items, unit, cardBg }) => (
  <div className="overflow-x-auto pb-2 mt-3">
    <div className="flex gap-2 min-w-max">
      {items.map((item, i) => {
        const time = new Date(item.dt * 1000);
        const emoji = getWeatherEmoji(item.weather[0], true);
        return (
          <div key={i} className={`flex flex-col items-center gap-1.5 rounded-xl border backdrop-blur-sm px-3 py-2 min-w-[72px] ${cardBg}`}>
            <span className="text-xs opacity-60 font-medium">{format(time, 'HH:mm')}</span>
            <span className="text-xl">{emoji}</span>
            <span className="text-sm font-bold">{formatTemp(item.main.temp, unit)}</span>
            {item.pop > 0.05 && (
              <span className="text-xs text-blue-300">{Math.round(item.pop * 100)}%💧</span>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

const ForecastCard: React.FC<Props> = ({ forecasts, unit, theme }) => {
  const cardBg = getThemeCardBg(theme);
  const [expanded, setExpanded] = useState<number | null>(null);

  const allTemps = forecasts.flatMap((f) => [f.tempMin, f.tempMax]);
  const minTemp = Math.min(...allTemps);
  const maxTemp = Math.max(...allTemps);
  const range = maxTemp - minTemp || 1;

  const getTempBarStyle = (min: number, max: number) => {
    const left = ((min - minTemp) / range) * 100;
    const width = ((max - min) / range) * 100;
    return { left: `${left}%`, width: `${Math.max(width, 4)}%` };
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
      className="text-white"
    >
      <h2 className="text-lg font-semibold opacity-80 mb-4 uppercase tracking-wider flex items-center gap-2">
        <span>📅</span> 7-Day Forecast
      </h2>

      <div className="space-y-2">
        {forecasts.map((day, i) => {
          const isExpanded = expanded === i;
          const isToday = i === 0;
          const emoji = getWeatherEmoji(day.weather, true);

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <button
                onClick={() => setExpanded(isExpanded ? null : i)}
                className={`w-full rounded-2xl border backdrop-blur-sm px-4 py-3 transition-all hover:scale-[1.01] active:scale-[0.99] ${cardBg} ${isExpanded ? 'ring-2 ring-white/30' : ''}`}
              >
                <div className="flex items-center gap-3">
                  {/* Day */}
                  <div className="w-24 text-left">
                    <div className="font-semibold text-sm">
                      {isToday ? 'Today' : format(day.date, 'EEEE')}
                    </div>
                    <div className="text-xs opacity-60">{format(day.date, 'MMM d')}</div>
                  </div>

                  {/* Emoji */}
                  <span className="text-2xl w-8">{emoji}</span>

                  {/* Description */}
                  <div className="hidden sm:block flex-1 text-left">
                    <span className="text-sm opacity-70">{capitalizeWords(day.weather.description)}</span>
                  </div>

                  {/* Rain */}
                  {day.pop > 0.1 && (
                    <div className="flex items-center gap-1 text-blue-300 text-xs w-12">
                      <Droplets className="w-3 h-3" />
                      {Math.round(day.pop * 100)}%
                    </div>
                  )}

                  {/* Temp bar */}
                  <div className="flex-1 hidden md:flex items-center gap-2">
                    <span className="text-sm opacity-60 w-10 text-right">{Math.round(day.tempMin)}°</span>
                    <div className="flex-1 h-1.5 bg-white/20 rounded-full relative">
                      <div
                        className="absolute h-full rounded-full bg-gradient-to-r from-blue-400 to-orange-400"
                        style={getTempBarStyle(day.tempMin, day.tempMax)}
                      />
                    </div>
                    <span className="text-sm font-bold w-10">{Math.round(day.tempMax)}°</span>
                  </div>

                  {/* Mobile temps */}
                  <div className="flex md:hidden items-center gap-2 text-sm">
                    <span className="opacity-60">{Math.round(day.tempMin)}°</span>
                    <span className="font-bold">{Math.round(day.tempMax)}°</span>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 opacity-60 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                  />
                </div>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className={`mx-2 rounded-b-2xl border border-t-0 backdrop-blur-sm px-4 pb-4 ${cardBg}`}>
                      <div className="flex flex-wrap gap-4 pt-3 pb-2 text-sm">
                        <div className="flex items-center gap-1.5 opacity-70">
                          <Droplets className="w-4 h-4" />
                          <span>Humidity: <b>{day.humidity}%</b></span>
                        </div>
                        <div className="flex items-center gap-1.5 opacity-70">
                          <Wind className="w-4 h-4" />
                          <span>Wind: <b>{day.windSpeed} m/s</b></span>
                        </div>
                        <div className="flex items-center gap-1.5 opacity-70">
                          <span>💧 Rain chance: <b>{Math.round(day.pop * 100)}%</b></span>
                        </div>
                      </div>
                      <HourlyRow items={day.items} unit={unit} cardBg={cardBg} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default ForecastCard;
