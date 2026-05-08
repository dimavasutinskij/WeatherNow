import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Layers } from 'lucide-react';
import type { WeatherTheme } from '../types/weather';
import { getThemeCardBg } from '../utils/weatherUtils';

interface Props {
  lat: number;
  lon: number;
  apiKey: string;
  theme: WeatherTheme;
  cityName: string;
}

type MapLayer = 'temp_new' | 'precipitation_new' | 'clouds_new' | 'wind_new' | 'pressure_new';

const LAYERS: { id: MapLayer; label: string; emoji: string }[] = [
  { id: 'temp_new', label: 'Temperature', emoji: '🌡️' },
  { id: 'precipitation_new', label: 'Precipitation', emoji: '🌧️' },
  { id: 'clouds_new', label: 'Clouds', emoji: '☁️' },
  { id: 'wind_new', label: 'Wind', emoji: '💨' },
  { id: 'pressure_new', label: 'Pressure', emoji: '📊' },
];

const WeatherMap: React.FC<Props> = ({ lat, lon, apiKey, theme, cityName }) => {
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const tileLayerRef = useRef<any>(null);
  const weatherLayerRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [activeLayer, setActiveLayer] = useState<MapLayer>('temp_new');
  const [mapLoaded, setMapLoaded] = useState(false);
  const cardBg = getThemeCardBg(theme);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const initMap = async () => {
      try {
        const L = (await import('leaflet')).default;

        // Fix default marker icons
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });

        const map = L.map(mapContainerRef.current!, {
          center: [lat, lon],
          zoom: 8,
          zoomControl: true,
          attributionControl: false,
        });

        mapRef.current = map;

        // Base tile layer (dark)
        tileLayerRef.current = L.tileLayer(
          'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
          { subdomains: 'abcd', maxZoom: 19 }
        ).addTo(map);

        // Weather overlay
        weatherLayerRef.current = L.tileLayer(
          `https://tile.openweathermap.org/map/${activeLayer}/{z}/{x}/{y}.png?appid=${apiKey}`,
          { opacity: 0.7, maxZoom: 19 }
        ).addTo(map);

        // Custom marker
        const customIcon = L.divIcon({
          className: '',
          html: `<div style="
            width:36px;height:36px;
            background:rgba(255,255,255,0.9);
            border-radius:50%;
            display:flex;align-items:center;justify-content:center;
            font-size:18px;
            box-shadow:0 0 0 3px rgba(255,255,255,0.4), 0 4px 12px rgba(0,0,0,0.4);
          ">📍</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });

        markerRef.current = L.marker([lat, lon], { icon: customIcon })
          .addTo(map)
          .bindPopup(`<b>${cityName}</b>`)
          .openPopup();

        setMapLoaded(true);
      } catch (err) {
        console.error('Map init error:', err);
      }
    };

    initMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update map when location changes
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView([lat, lon], 8);
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lon]);
      markerRef.current.setPopupContent(`<b>${cityName}</b>`);
    }
  }, [lat, lon, cityName]);

  // Update weather layer
  useEffect(() => {
    if (!mapRef.current || !weatherLayerRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    mapRef.current.removeLayer(weatherLayerRef.current);

    import('leaflet').then((leafletModule) => {
      const L = leafletModule.default;
      weatherLayerRef.current = L.tileLayer(
        `https://tile.openweathermap.org/map/${activeLayer}/{z}/{x}/{y}.png?appid=${apiKey}`,
        { opacity: 0.7, maxZoom: 19 }
      ).addTo(mapRef.current);
    });
  }, [activeLayer, apiKey]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4, ease: 'easeOut' }}
      className="text-white"
    >
      <h2 className="text-lg font-semibold opacity-80 mb-4 uppercase tracking-wider flex items-center gap-2">
        <Layers className="w-5 h-5" />
        Interactive Map
      </h2>

      {/* Layer selector */}
      <div className="flex flex-wrap gap-2 mb-3">
        {LAYERS.map((layer) => (
          <button
            key={layer.id}
            onClick={() => setActiveLayer(layer.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border backdrop-blur-sm transition-all ${
              activeLayer === layer.id
                ? 'bg-white/30 border-white/50 scale-105'
                : `${cardBg} opacity-70 hover:opacity-100`
            }`}
          >
            <span>{layer.emoji}</span>
            <span>{layer.label}</span>
          </button>
        ))}
      </div>

      {/* Map container */}
      <div className={`relative rounded-2xl border overflow-hidden ${cardBg}`} style={{ height: '380px' }}>
        <div ref={mapContainerRef} className="absolute inset-0" />
        {!mapLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span className="text-sm opacity-70">Loading map...</span>
            </div>
          </div>
        )}

        {/* Attribution */}
        <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-lg z-[1000]">
          © OpenWeatherMap | © CartoDB
        </div>
      </div>
    </motion.div>
  );
};

export default WeatherMap;
