import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Search, MapPin, X, Loader2 } from 'lucide-react';
import { searchCities } from '../services/weatherApi';
import type { GeocodingResult } from '../types/weather';

interface Props {
  onSelect: (lat: number, lon: number, name: string) => void;
  onGeolocate: () => void;
  apiKey: string;
  theme: string;
  isGeolocating: boolean;
}

const SearchBar: React.FC<Props> = ({ onSelect, onGeolocate, apiKey, theme, isGeolocating }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const isLight = theme === 'snowy';
  const inputBg = isLight ? 'bg-white/60 border-slate-300 text-slate-900 placeholder-slate-500' : 'bg-white/15 border-white/30 text-white placeholder-white/60';
  const dropdownBg = isLight ? 'bg-white text-slate-900' : 'bg-slate-800/95 text-white';
  const hoverBg = isLight ? 'hover:bg-slate-100' : 'hover:bg-white/10';

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim() || !apiKey) return;
    setIsSearching(true);
    try {
      const data = await searchCities(q, apiKey);
      setResults(data);
      setShowDropdown(true);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [apiKey]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length >= 2) {
      debounceRef.current = setTimeout(() => doSearch(query), 400);
    } else {
      setResults([]);
      setShowDropdown(false);
    }
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, doSearch]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (result: GeocodingResult) => {
    const name = `${result.name}${result.state ? ', ' + result.state : ''}, ${result.country}`;
    onSelect(result.lat, result.lon, name);
    setQuery('');
    setShowDropdown(false);
    setResults([]);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-lg">
      <div className={`flex items-center gap-2 rounded-2xl border backdrop-blur-md px-4 py-3 transition-all ${inputBg}`}>
        {isSearching ? (
          <Loader2 className="w-5 h-5 animate-spin shrink-0 opacity-70" />
        ) : (
          <Search className="w-5 h-5 shrink-0 opacity-70" />
        )}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setShowDropdown(true)}
          placeholder="Search city..."
          className="flex-1 bg-transparent outline-none text-sm font-medium"
          onKeyDown={(e) => e.key === 'Escape' && setShowDropdown(false)}
        />
        {query && (
          <button onClick={() => { setQuery(''); setResults([]); setShowDropdown(false); }}>
            <X className="w-4 h-4 opacity-60 hover:opacity-100 transition-opacity" />
          </button>
        )}
        <div className="w-px h-5 bg-current opacity-20" />
        <button
          onClick={onGeolocate}
          disabled={isGeolocating}
          className="flex items-center gap-1.5 text-sm font-medium opacity-80 hover:opacity-100 transition-opacity disabled:opacity-50"
          title="Use my location"
        >
          {isGeolocating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <MapPin className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">Locate</span>
        </button>
      </div>

      {showDropdown && results.length > 0 && (
        <div className={`absolute top-full mt-2 left-0 right-0 rounded-2xl shadow-2xl border border-white/10 overflow-hidden z-50 backdrop-blur-md ${dropdownBg}`}>
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => handleSelect(r)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${hoverBg}`}
            >
              <MapPin className="w-4 h-4 opacity-60 shrink-0" />
              <div>
                <div className="font-semibold text-sm">{r.name}</div>
                <div className="text-xs opacity-60">
                  {r.state ? `${r.state}, ` : ''}{r.country}
                  <span className="ml-2 opacity-50">
                    {r.lat.toFixed(2)}°N {r.lon.toFixed(2)}°E
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
