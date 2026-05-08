import React from 'react';
import { motion } from 'framer-motion';
import { Wind } from 'lucide-react';
import type { WeatherTheme } from '../types/weather';
import { getThemeCardBg, getAQILabel } from '../utils/weatherUtils';

interface AirQualityData {
  aqi: number;
  components: Record<string, number>;
}

interface Props {
  data: AirQualityData | null;
  theme: WeatherTheme;
}

const POLLUTANTS = [
  { key: 'co', label: 'CO', unit: 'μg/m³', safe: 10000 },
  { key: 'no2', label: 'NO₂', unit: 'μg/m³', safe: 200 },
  { key: 'o3', label: 'O₃', unit: 'μg/m³', safe: 180 },
  { key: 'pm2_5', label: 'PM2.5', unit: 'μg/m³', safe: 25 },
  { key: 'pm10', label: 'PM10', unit: 'μg/m³', safe: 50 },
  { key: 'so2', label: 'SO₂', unit: 'μg/m³', safe: 350 },
];

const AQI_COLORS = ['', 'bg-green-400', 'bg-yellow-400', 'bg-orange-400', 'bg-red-400', 'bg-purple-500'];

const AirQualityCard: React.FC<Props> = ({ data, theme }) => {
  const cardBg = getThemeCardBg(theme);

  if (!data) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className={`rounded-2xl border backdrop-blur-sm p-4 ${cardBg} text-white`}
      >
        <div className="flex items-center gap-2 opacity-60">
          <Wind className="w-4 h-4" />
          <span className="text-sm">Air quality data unavailable</span>
        </div>
      </motion.div>
    );
  }

  const { label, color } = getAQILabel(data.aqi);
  const aqiColor = AQI_COLORS[data.aqi] || 'bg-gray-400';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className={`rounded-2xl border backdrop-blur-sm p-5 ${cardBg} text-white`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold opacity-70 uppercase tracking-wider flex items-center gap-2">
          <Wind className="w-4 h-4" />
          Air Quality
        </h3>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${aqiColor}`} />
          <span className={`text-sm font-bold ${color}`}>{label}</span>
          <span className="text-xs opacity-50">AQI {data.aqi}/5</span>
        </div>
      </div>

      {/* AQI bar */}
      <div className="flex gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((level) => (
          <motion.div
            key={level}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 0.1 * level }}
            className={`flex-1 h-2 rounded-full ${level <= data.aqi ? aqiColor : 'bg-white/20'}`}
          />
        ))}
      </div>

      {/* Pollutants */}
      <div className="grid grid-cols-3 gap-2">
        {POLLUTANTS.map((p) => {
          const value = data.components[p.key] ?? 0;
          const pct = Math.min((value / p.safe) * 100, 100);
          return (
            <div key={p.key} className="flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold opacity-80">{p.label}</span>
                <span className="text-xs opacity-60">{value.toFixed(1)}</span>
              </div>
              <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className={`h-full rounded-full ${pct > 80 ? 'bg-red-400' : pct > 50 ? 'bg-yellow-400' : 'bg-green-400'}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default AirQualityCard;
