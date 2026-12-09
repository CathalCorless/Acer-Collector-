"use client";

import { useEffect, useState } from "react";
import { setLocalFlag, useLocalFlag } from "./localFlag";

// Forecasts come from Open-Meteo (https://open-meteo.com): free, no API key.
// Note: Open-Meteo's free API is for non-commercial use. If the app starts
// earning money, switch to one of their paid plans (same API, plus an apikey).

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
}

export interface Forecast {
  current: { temp: number; code: number; wind: number; humidity: number };
  daily: {
    date: string[];
    code: number[];
    tmax: number[];
    tmin: number[];
    rain: number[]; // mm
    gust: number[]; // km/h
    uv: number[];
  };
}

const PLACE_KEY = "acer-weather-place";
const UNITS_KEY = "acer-units";
const CACHE_KEY = "acer-weather-cache";
const CACHE_MS = 60 * 60 * 1000; // refresh at most hourly

// ---------- Location & units (kept in localStorage) ----------

export function usePlace(): Place | null | "loading" {
  const raw = useLocalFlag(PLACE_KEY);
  if (raw === "ssr") return "loading";
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Place;
  } catch {
    return null;
  }
}

export function savePlace(p: Place | null) {
  if (p) setLocalFlag(PLACE_KEY, JSON.stringify(p));
  else {
    localStorage.removeItem(PLACE_KEY);
    setLocalFlag(CACHE_KEY, "");
  }
}

export type Units = "metric" | "imperial";

export function useUnits(): Units {
  return useLocalFlag(UNITS_KEY) === "imperial" ? "imperial" : "metric";
}

export function setUnits(u: Units) {
  setLocalFlag(UNITS_KEY, u);
}

export function fmtTemp(c: number, u: Units) {
  return u === "imperial" ? `${Math.round((c * 9) / 5 + 32)}°F` : `${Math.round(c)}°C`;
}
export function fmtRain(mm: number, u: Units) {
  return u === "imperial" ? `${(mm / 25.4).toFixed(2)} in` : `${Math.round(mm)} mm`;
}
export function fmtWind(kmh: number, u: Units) {
  return u === "imperial" ? `${Math.round(kmh / 1.609)} mph` : `${Math.round(kmh)} km/h`;
}

// ---------- API calls ----------

export async function searchPlaces(query: string): Promise<(Place & { detail: string })[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Place search failed");
  const json = await res.json();
  type R = { name: string; latitude: number; longitude: number; country?: string; admin1?: string };
  return ((json.results ?? []) as R[]).map((r) => ({
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    detail: [r.admin1, r.country].filter(Boolean).join(", "),
  }));
}

async function fetchForecast(p: Place): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: p.latitude.toFixed(3),
    longitude: p.longitude.toFixed(3),
    current: "temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_gusts_10m_max,uv_index_max",
    timezone: "auto",
    forecast_days: "7",
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error("Forecast failed");
  const j = await res.json();
  const n = (a: (number | null)[]) => a.map((v) => v ?? 0);
  return {
    current: {
      temp: j.current.temperature_2m,
      code: j.current.weather_code,
      wind: j.current.wind_speed_10m,
      humidity: j.current.relative_humidity_2m,
    },
    daily: {
      date: j.daily.time,
      code: n(j.daily.weather_code),
      tmax: n(j.daily.temperature_2m_max),
      tmin: n(j.daily.temperature_2m_min),
      rain: n(j.daily.precipitation_sum),
      gust: n(j.daily.wind_gusts_10m_max),
      uv: n(j.daily.uv_index_max),
    },
  };
}

/** Forecast for a place, cached in localStorage for an hour. */
export function useForecast(place: Place | null | "loading") {
  const [state, setState] = useState<{ data?: Forecast; error?: string; loading: boolean }>({ loading: true });
  const key = place && place !== "loading" ? `${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}` : "";

  useEffect(() => {
    if (!key || !place || place === "loading") return;
    let alive = true;
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (cached?.key === key && Date.now() - cached.at < CACHE_MS) {
        queueMicrotask(() => alive && setState({ data: cached.data, loading: false }));
        return () => {
          alive = false;
        };
      }
    } catch {
      /* ignore bad cache */
    }
    fetchForecast(place)
      .then((data) => {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ key, at: Date.now(), data }));
        if (alive) setState({ data, loading: false });
      })
      .catch(() => alive && setState({ error: "Couldn't load the forecast. Check your connection.", loading: false }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}

// ---------- Weather codes (WMO) ----------

export function describe(code: number): { label: string; icon: string } {
  if (code === 0) return { label: "Clear", icon: "☀️" };
  if (code <= 2) return { label: "Partly cloudy", icon: "⛅" };
  if (code === 3) return { label: "Overcast", icon: "☁️" };
  if (code === 45 || code === 48) return { label: "Fog", icon: "🌫️" };
  if (code >= 51 && code <= 57) return { label: "Drizzle", icon: "🌦️" };
  if (code >= 61 && code <= 67) return { label: "Rain", icon: "🌧️" };
  if (code >= 71 && code <= 77) return { label: "Snow", icon: "🌨️" };
  if (code >= 80 && code <= 82) return { label: "Showers", icon: "🌦️" };
  if (code === 85 || code === 86) return { label: "Snow showers", icon: "🌨️" };
  if (code >= 95) return { label: "Thunderstorm", icon: "⛈️" };
  return { label: "—", icon: "🌡️" };
}

export function dayName(date: string, index: number) {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short" });
}
