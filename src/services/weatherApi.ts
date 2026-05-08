import axios from 'axios';
import type { CurrentWeather, ForecastResponse, GeocodingResult } from '../types/weather';

const BASE_URL = 'https://api.openweathermap.org';

export const getApiKey = (): string => {
  return (window as any).__WEATHER_API_KEY__ || '';
};

export async function getCurrentWeather(
  lat: number,
  lon: number,
  units: 'metric' | 'imperial',
  apiKey: string
): Promise<CurrentWeather> {
  const { data } = await axios.get(`${BASE_URL}/data/2.5/weather`, {
    params: { lat, lon, units, appid: apiKey, lang: 'en' },
  });
  return data;
}

export async function getForecast(
  lat: number,
  lon: number,
  units: 'metric' | 'imperial',
  apiKey: string
): Promise<ForecastResponse> {
  const { data } = await axios.get(`${BASE_URL}/data/2.5/forecast`, {
    params: { lat, lon, units, appid: apiKey, lang: 'en', cnt: 40 },
  });
  return data;
}

export async function searchCities(query: string, apiKey: string): Promise<GeocodingResult[]> {
  const { data } = await axios.get(`${BASE_URL}/geo/1.0/direct`, {
    params: { q: query, limit: 5, appid: apiKey },
  });
  return data;
}

export async function reverseGeocode(
  lat: number,
  lon: number,
  apiKey: string
): Promise<GeocodingResult[]> {
  const { data } = await axios.get(`${BASE_URL}/geo/1.0/reverse`, {
    params: { lat, lon, limit: 1, appid: apiKey },
  });
  return data;
}

export async function getAirQuality(
  lat: number,
  lon: number,
  apiKey: string
): Promise<{ list: Array<{ main: { aqi: number }; components: Record<string, number> }> }> {
  const { data } = await axios.get(`${BASE_URL}/data/2.5/air_pollution`, {
    params: { lat, lon, appid: apiKey },
  });
  return data;
}
