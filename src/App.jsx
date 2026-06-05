import { useCallback, useEffect, useState } from "react";
import "./App.css";

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

function wmoLabel(code) {
  const map = {
    0: { label: "Clear", icon: "☀️" },
    1: { label: "Mainly clear", icon: "🌤️" },
    2: { label: "Partly cloudy", icon: "⛅" },
    3: { label: "Overcast", icon: "☁️" },
    45: { label: "Fog", icon: "🌫️" },
    48: { label: "Fog", icon: "🌫️" },
    51: { label: "Light drizzle", icon: "🌦️" },
    53: { label: "Drizzle", icon: "🌧️" },
    55: { label: "Heavy drizzle", icon: "🌧️" },
    56: { label: "Freezing drizzle", icon: "🌧️" },
    57: { label: "Freezing drizzle", icon: "🌧️" },
    61: { label: "Light rain", icon: "🌧️" },
    63: { label: "Rain", icon: "🌧️" },
    65: { label: "Heavy rain", icon: "🌧️" },
    66: { label: "Freezing rain", icon: "🌨️" },
    67: { label: "Freezing rain", icon: "🌨️" },
    71: { label: "Light snow", icon: "🌨️" },
    73: { label: "Snow", icon: "❄️" },
    75: { label: "Heavy snow", icon: "❄️" },
    77: { label: "Snow grains", icon: "❄️" },
    80: { label: "Rain showers", icon: "🌦️" },
    81: { label: "Rain showers", icon: "🌧️" },
    82: { label: "Violent showers", icon: "⛈️" },
    85: { label: "Snow showers", icon: "🌨️" },
    86: { label: "Snow showers", icon: "🌨️" },
    95: { label: "Thunderstorm", icon: "⛈️" },
    96: { label: "Thunderstorm + hail", icon: "⛈️" },
    99: { label: "Thunderstorm + hail", icon: "⛈️" },
  };
  return map[code] ?? { label: "Unknown", icon: "🌡️" };
}

async function geocode(name) {
  const params = new URLSearchParams({ name, count: "8", language: "en" });
  const res = await fetch(`${GEO_URL}?${params}`);
  if (!res.ok) throw new Error("Geocoding failed");
  const data = await res.json();
  if (!data.results?.length) throw new Error("No places found");
  return data.results;
}

async function fetchWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current:
      "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
    timezone: "auto",
  });
  const res = await fetch(`${WEATHER_URL}?${params}`);
  if (!res.ok) throw new Error("Weather request failed");
  const data = await res.json();
  if (!data.current) throw new Error("No current weather in response");
  return data;
}

export default function App() {
  const [query, setQuery] = useState("San Francisco");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState("dark");

  const loadWeather = useCallback(async (place) => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchWeather(place.latitude, place.longitude);
      setWeather({ place, data });
    } catch (e) {
      setWeather(null);
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  const search = async (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setLoading(true);
    setError("");
    setWeather(null);
    setSelected(null);
    try {
      const list = await geocode(q);
      setResults(list);
      const first = list[0];
      setSelected(first);
      await loadWeather(first);
    } catch (e) {
      setResults([]);
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const list = await geocode("San Francisco");
        setResults(list);
        const first = list[0];
        setSelected(first);
        const data = await fetchWeather(first.latitude, first.longitude);
        setWeather({ place: first, data });
      } catch (e) {
        setError(e.message || "Could not load default city");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  const pickPlace = async (place) => {
    setSelected(place);
    await loadWeather(place);
  };

  const current = weather?.data?.current;
  const meta = current ? wmoLabel(current.weather_code) : null;
  const units = weather?.data?.current_units;

  return (
    <div className="app" data-theme={theme}>
      <header className="header">
        <div className="header__top">
          <div>
            <h1 className="title">Weather</h1>
            <p className="tagline">
              Data from{" "}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noreferrer noopener"
              >
                Open-Meteo
              </a>{" "}
              (free, no API key)
            </p>
          </div>

          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"))}
            aria-pressed={theme === "dark"}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            <span className="theme-toggle__label">{theme === "dark" ? "Dark" : "Light"}</span>
            <span className="theme-toggle__track" aria-hidden="true">
              <span className="theme-toggle__thumb" />
            </span>
          </button>
        </div>
      </header>

      <form className="search" onSubmit={search}>
        <input
          className="input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="City or town"
          aria-label="Search location"
          autoComplete="off"
        />
        <button className="btn" type="submit" disabled={loading}>
          Search
        </button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {results.length > 1 && (
        <div className="chips" role="listbox" aria-label="Matching places">
          {results.map((p) => {
            const active = selected?.id === p.id;
            const sub = [p.admin1, p.country_code].filter(Boolean).join(", ");
            return (
              <button
                key={p.id}
                type="button"
                className={`chip ${active ? "chip--active" : ""}`}
                onClick={() => pickPlace(p)}
                disabled={loading}
              >
                <span className="chip__name">{p.name}</span>
                {sub && <span className="chip__sub">{sub}</span>}
              </button>
            );
          })}
        </div>
      )}

      {weather && current && meta && (
        <article className="card">
          <div className="card__location">
            <h2 className="card__title">
              {weather.place.name}
              {weather.place.admin1 && (
                <span className="card__region">, {weather.place.admin1}</span>
              )}
            </h2>
            <p className="card__country">{weather.place.country}</p>
          </div>

          <div className="card__hero">
            <span className="card__icon" aria-hidden>
              {meta.icon}
            </span>
            <div>
              <p className="card__condition">{meta.label}</p>
              <p className="card__temp">
                {Math.round(current.temperature_2m)}
                {units?.temperature_2m ?? "°C"}
              </p>
              <p className="card__feels">
                Feels like {Math.round(current.apparent_temperature)}
                {units?.apparent_temperature ?? "°C"}
              </p>
            </div>
          </div>

          <dl className="stats">
            <div className="stat">
              <dt>Humidity</dt>
              <dd>
                {current.relative_humidity_2m}
                {units?.relative_humidity_2m ?? "%"}
              </dd>
            </div>
            <div className="stat">
              <dt>Wind</dt>
              <dd>
                {current.wind_speed_10m}
                {units?.wind_speed_10m ?? " km/h"}
              </dd>
            </div>
          </dl>
        </article>
      )}

      {loading && !weather && <p className="muted">Loading…</p>}
    </div>
  );
}