// Add ThemeContext and useTheme hook
import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

const App = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className={`app ${theme}`}> // Apply theme class
      <header className="header">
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
};

export default App;