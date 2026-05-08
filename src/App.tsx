import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Settings, Thermometer, MapPin, AlertTriangle } from 'lucide-react';

import WeatherBackground from './components/WeatherBackground';
import SearchBar from './components/SearchBar';
import CurrentWeatherCard from './components/CurrentWeatherCard';
import ForecastCard from './components/ForecastCard';
import WeatherMap from './components/WeatherMap';
import ApiKeyModal from './components/ApiKeyModal';
import AirQualityCard from './components/AirQualityCard';
import HourlyChart from './components/HourlyChart';

import { getCurrentWeather, getForecast, reverseGeocode, getAirQuality } from './services/weatherApi';
import { getWeatherTheme, isDaytime, getThemeGradient, groupForecastByDay } from './utils/weatherUtils';

import type { CurrentWeather, ForecastResponse, TemperatureUnit, WeatherTheme, DailyForecast } from './types/weather';

const DEFAULT_CITY = { lat: 52.2297, lon: 21.0122, name: 'Warsaw, PL' };
const LS_KEY = 'weathernow_apikey';

interface AirQualityState {
  aqi: number;
  components: Record<string, number>;
}

export default function App() {
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem(LS_KEY) || '');
  const [showApiModal, setShowApiModal] = useState<boolean>(!localStorage.getItem(LS_KEY));
  const [apiError, setApiError] = useState<string>('');

  const [location, setLocation] = useState(DEFAULT_CITY);
  const [unit, setUnit] = useState<TemperatureUnit>('metric');
  const [theme, setTheme] = useState<WeatherTheme>('clear-day');
  const [isDay, setIsDay] = useState(true);

  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [dailyForecasts, setDailyForecasts] = useState<DailyForecast[]>([]);
  const [airQuality, setAirQuality] = useState<AirQualityState | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isGeolocating, setIsGeolocating] = useState(false);
  const [error, setError] = useState<string>('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [activeView, setActiveView] = useState<'weather' | 'map'>('weather');

  const fetchWeatherData = useCallback(async (lat: number, lon: number, key: string, u: TemperatureUnit) => {
    if (!key) return;
    setIsLoading(true);
    setError('');

    try {
      const [curr, fore, aq] = await Promise.allSettled([
        getCurrentWeather(lat, lon, u, key),
        getForecast(lat, lon, u, key),
        getAirQuality(lat, lon, key),
      ]);

      if (curr.status === 'fulfilled') {
        const w = curr.value;
        setCurrentWeather(w);
        const day = isDaytime(w.sys.sunrise, w.sys.sunset, w.dt);
        setIsDay(day);
        setTheme(getWeatherTheme(w.weather[0], day));
        setLastUpdated(new Date());
      } else {
        const msg = (curr.reason as any)?.response?.data?.message || 'Failed to load weather data';
        if (msg.includes('Invalid API key') || msg.includes('401')) {
          setApiError('Invalid API key. Please check and try again.');
          setShowApiModal(true);
          localStorage.removeItem(LS_KEY);
          setApiKey('');
        } else {
          setError(msg);
        }
      }

      if (fore.status === 'fulfilled') {
        setForecast(fore.value);
        setDailyForecasts(groupForecastByDay(fore.value.list));
      }

      if (aq.status === 'fulfilled') {
        const aqData = aq.value.list[0];
        setAirQuality({ aqi: aqData.main.aqi, components: aqData.components });
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load when API key is set
  useEffect(() => {
    if (apiKey) {
      fetchWeatherData(location.lat, location.lon, apiKey, unit);
    }
  }, [apiKey]);

  // Refetch when unit changes
  useEffect(() => {
    if (apiKey && currentWeather) {
      fetchWeatherData(location.lat, location.lon, apiKey, unit);
    }
  }, [unit]);

  const handleApiKeySubmit = (key: string) => {
    setApiKey(key);
    localStorage.setItem(LS_KEY, key);
    setShowApiModal(false);
    setApiError('');
    fetchWeatherData(DEFAULT_CITY.lat, DEFAULT_CITY.lon, key, unit);
  };

  const handleLocationSelect = (lat: number, lon: number, name: string) => {
    setLocation({ lat, lon, name });
    fetchWeatherData(lat, lon, apiKey, unit);
  };

  const handleGeolocate = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }
    setIsGeolocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        try {
          const results = await reverseGeocode(lat, lon, apiKey);
          const name = results[0]
            ? `${results[0].name}${results[0].state ? ', ' + results[0].state : ''}, ${results[0].country}`
            : `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
          setLocation({ lat, lon, name });
          fetchWeatherData(lat, lon, apiKey, unit);
        } catch {
          setLocation({ lat, lon, name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°` });
          fetchWeatherData(lat, lon, apiKey, unit);
        } finally {
          setIsGeolocating(false);
        }
      },
      (err) => {
        setIsGeolocating(false);
        setError('Unable to get your location: ' + err.message);
      },
      { timeout: 10000 }
    );
  };

  const gradient = getThemeGradient(theme);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${gradient} transition-all duration-1000 relative overflow-x-hidden`}>
      {/* Animated background */}
      <WeatherBackground theme={theme} />

      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={showApiModal}
        onSubmit={handleApiKeySubmit}
        error={apiError}
      />

      {/* Main content */}
      <div className="relative z-10 min-h-screen">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-0 z-30 backdrop-blur-md bg-black/20 border-b border-white/10"
        >
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2 shrink-0">
              <motion.span
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, repeatDelay: 5 }}
                className="text-2xl"
              >
                🌤️
              </motion.span>
              <span className="text-white font-bold text-lg tracking-tight hidden sm:block">WeatherNow</span>
            </div>

            {/* Search */}
            <div className="flex-1">
              <SearchBar
                onSelect={handleLocationSelect}
                onGeolocate={handleGeolocate}
                apiKey={apiKey}
                theme={theme}
                isGeolocating={isGeolocating}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Unit toggle */}
              <button
                onClick={() => setUnit((u) => u === 'metric' ? 'imperial' : 'metric')}
                className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl px-3 py-2 text-white text-sm font-medium transition-all"
                title="Toggle temperature unit"
              >
                <Thermometer className="w-4 h-4" />
                <span>{unit === 'metric' ? '°C' : '°F'}</span>
              </button>

              {/* Refresh */}
              <button
                onClick={() => fetchWeatherData(location.lat, location.lon, apiKey, unit)}
                disabled={isLoading}
                className="bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl p-2 text-white transition-all disabled:opacity-50"
                title="Refresh data"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>

              {/* Settings / change API key */}
              <button
                onClick={() => { setApiError(''); setShowApiModal(true); }}
                className="bg-white/15 hover:bg-white/25 border border-white/25 rounded-xl p-2 text-white transition-all"
                title="Change API Key"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.header>

        {/* Location bar */}
        {currentWeather && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-6xl mx-auto px-4 pt-6 pb-2"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 text-white/80">
                <MapPin className="w-4 h-4" />
                <span className="text-lg font-semibold">
                  {currentWeather.name}, {currentWeather.sys.country}
                </span>
                <span className="text-sm opacity-60">
                  ({location.lat.toFixed(2)}°, {location.lon.toFixed(2)}°)
                </span>
              </div>
              {lastUpdated && (
                <span className="text-white/50 text-xs">
                  Updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </div>
          </motion.div>
        )}

        {/* View toggle tabs */}
        {currentWeather && (
          <div className="max-w-6xl mx-auto px-4 pt-4">
            <div className="inline-flex bg-black/20 border border-white/15 rounded-2xl p-1 gap-1">
              {(['weather', 'map'] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => setActiveView(view)}
                  className={`px-5 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                    activeView === view
                      ? 'bg-white/25 text-white shadow'
                      : 'text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {view === 'weather' ? '🌡️ Weather' : '🗺️ Map'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-6xl mx-auto px-4 pt-4"
            >
              <div className="flex items-center gap-3 bg-red-500/20 border border-red-500/30 text-red-200 rounded-2xl px-4 py-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span className="text-sm">{error}</span>
                <button
                  onClick={() => setError('')}
                  className="ml-auto text-red-300 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading skeleton */}
        {isLoading && !currentWeather && (
          <div className="max-w-6xl mx-auto px-4 pt-8">
            <div className="flex flex-col items-center justify-center gap-6 py-20 text-white">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full"
              />
              <div className="text-center">
                <div className="text-xl font-semibold">Loading weather data...</div>
                <div className="text-white/60 text-sm mt-1">Fetching current conditions</div>
              </div>
            </div>
          </div>
        )}

        {/* No API key / not started */}
        {!apiKey && !isLoading && (
          <div className="max-w-6xl mx-auto px-4 pt-20">
            <div className="text-center text-white">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="text-8xl mb-6"
              >
                🌤️
              </motion.div>
              <h2 className="text-3xl font-bold mb-3">Welcome to WeatherNow</h2>
              <p className="text-white/70 text-lg mb-6">
                Enter your OpenWeatherMap API key to get started
              </p>
              <button
                onClick={() => setShowApiModal(true)}
                className="bg-white/20 hover:bg-white/30 border border-white/30 text-white font-semibold px-8 py-3 rounded-2xl transition-all"
              >
                Enter API Key
              </button>
            </div>
          </div>
        )}

        {/* Main weather content */}
        {currentWeather && !isLoading && (
          <div className="max-w-6xl mx-auto px-4 pt-6 pb-12">
            <AnimatePresence mode="wait">
              {activeView === 'weather' ? (
                <motion.div
                  key="weather"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  {/* Current weather */}
                  <CurrentWeatherCard
                    weather={currentWeather}
                    unit={unit}
                    theme={theme}
                    isDay={isDay}
                  />

                  {/* Hourly chart */}
                  {forecast && (
                    <HourlyChart
                      items={forecast.list}
                      theme={theme}
                    />
                  )}

                  {/* Air quality */}
                  <AirQualityCard data={airQuality} theme={theme} />

                  {/* 7-day forecast */}
                  {dailyForecasts.length > 0 && (
                    <ForecastCard
                      forecasts={dailyForecasts}
                      unit={unit}
                      theme={theme}
                    />
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="map"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <WeatherMap
                    lat={location.lat}
                    lon={location.lon}
                    apiKey={apiKey}
                    theme={theme}
                    cityName={`${currentWeather.name}, ${currentWeather.sys.country}`}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Footer */}
        <div className="max-w-6xl mx-auto px-4 py-4 text-center">
          <p className="text-white/30 text-xs">
            Powered by OpenWeatherMap API • WeatherNow © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
