import React from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import type { ForecastItem, WeatherTheme } from '../types/weather';
import { getThemeCardBg, getWeatherEmoji } from '../utils/weatherUtils';

interface Props {
  items: ForecastItem[];
  theme: WeatherTheme;
}

const HourlyChart: React.FC<Props> = ({ items, theme }) => {
  const cardBg = getThemeCardBg(theme);
  const displayItems = items.slice(0, 12);
  const temps = displayItems.map((i) => i.main.temp);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const range = maxTemp - minTemp || 1;
  const chartHeight = 80;

  const getY = (temp: number) => {
    return chartHeight - ((temp - minTemp) / range) * (chartHeight - 20) - 10;
  };

  const points = displayItems.map((item, i) => ({
    x: (i / (displayItems.length - 1)) * 100,
    y: getY(item.main.temp),
    temp: item.main.temp,
    time: new Date(item.dt * 1000),
    emoji: getWeatherEmoji(item.weather[0], true),
    pop: item.pop,
  }));

  const svgPath = points
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = points[i - 1];
      const cpx = (prev.x + p.x) / 2;
      return `C ${cpx} ${prev.y}, ${cpx} ${p.y}, ${p.x} ${p.y}`;
    })
    .join(' ');

  const fillPath = svgPath + ` L ${points[points.length - 1].x} ${chartHeight} L ${points[0].x} ${chartHeight} Z`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className={`rounded-2xl border backdrop-blur-sm p-4 ${cardBg} text-white`}
    >
      <h3 className="text-sm font-semibold opacity-70 uppercase tracking-wider mb-4 flex items-center gap-2">
        🕐 Hourly Forecast (Next 36h)
      </h3>

      {/* SVG Chart */}
      <div className="relative mb-4" style={{ height: `${chartHeight + 20}px` }}>
        <svg
          viewBox={`0 0 100 ${chartHeight}`}
          preserveAspectRatio="none"
          className="absolute inset-0 w-full"
          style={{ height: `${chartHeight}px` }}
        >
          <defs>
            <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>
          <motion.path
            d={fillPath}
            fill="url(#tempGrad)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          />
          <motion.path
            d={svgPath}
            fill="none"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="0.8"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
          {points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="1" fill="white" opacity="0.9" />
          ))}
        </svg>
      </div>

      {/* Scrollable items */}
      <div className="overflow-x-auto pb-1">
        <div className="flex gap-1 min-w-max">
          {displayItems.map((item, i) => {
            const time = new Date(item.dt * 1000);
            const emoji = getWeatherEmoji(item.weather[0], true);
            const isNow = i === 0;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`flex flex-col items-center gap-1 min-w-[56px] px-2 py-2 rounded-xl transition-all ${
                  isNow ? 'bg-white/25 ring-1 ring-white/40' : 'hover:bg-white/10'
                }`}
              >
                <span className="text-xs opacity-70 font-medium">
                  {isNow ? 'Now' : format(time, 'HH:mm')}
                </span>
                <span className="text-lg">{emoji}</span>
                <span className="text-xs font-bold">
                  {Math.round(item.main.temp)}°
                </span>
                {item.pop > 0.05 && (
                  <span className="text-xs text-blue-300">{Math.round(item.pop * 100)}%</span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

export default HourlyChart;
