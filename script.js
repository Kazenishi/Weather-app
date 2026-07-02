// ---------- Config ----------
const API_KEY = "dddcb2a9050f1a0ac04a6ae5d074361b";
const CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
const DEFAULT_CITY = "Port-au-Prince";

// NOTE: this key is exposed client-side, same as the original project.
// Fine for a personal/portfolio build. If this ever goes public, restrict
// the key by HTTP referrer in the OpenWeatherMap dashboard, or proxy
// requests through a small backend so the key never reaches the browser.

const ICONS = {
  Clear: "clear.png",
  Clouds: "clouds.png",
  Rain: "rain.png",
  Drizzle: "drizzle.png",
  Thunderstorm: "rain.png",
  Snow: "snow.png",
  Mist: "mist.png",
  Smoke: "mist.png",
  Haze: "mist.png",
  Dust: "mist.png",
  Fog: "mist.png",
  Sand: "mist.png",
  Ash: "mist.png",
  Squall: "mist.png",
  Tornado: "mist.png",
};

const TRANSLATIONS = {
  fr: {
    "search.label": "Nom de la ville",
    "search.placeholder": "Entrez le nom de la ville",
    "search.geo": "Utiliser ma position",
    "search.submit": "Rechercher",
    "toolbar.theme": "Changer de thème",
    "toolbar.unit": "Changer l'unité de température",
    "toolbar.lang": "Changer de langue",
    "weather.humidity": "Humidité",
    "weather.wind": "Vent",
    "weather.feelsLike": "Ressenti",
    "weather.forecast": "Prévisions sur 5 jours",
    "error.notFound": "Ville non trouvée. Vérifiez l'orthographe.",
    "error.generic": "Une erreur est survenue. Réessayez.",
    "error.geo": "Position indisponible, recherchez une ville.",
    "status.loading": "Recherche en cours…",
    "status.locating": "Localisation en cours…",
    days: ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"],
  },
  en: {
    "search.label": "City name",
    "search.placeholder": "Enter a city name",
    "search.geo": "Use my location",
    "search.submit": "Search",
    "toolbar.theme": "Toggle theme",
    "toolbar.unit": "Toggle temperature unit",
    "toolbar.lang": "Toggle language",
    "weather.humidity": "Humidity",
    "weather.wind": "Wind",
    "weather.feelsLike": "Feels like",
    "weather.forecast": "5-day forecast",
    "error.notFound": "City not found. Check the spelling.",
    "error.generic": "Something went wrong. Try again.",
    "error.geo": "Location unavailable, search a city instead.",
    "status.loading": "Searching…",
    "status.locating": "Locating…",
    days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  },
};

// ---------- State ----------
const state = {
  lang: "fr",
  unit: "metric", // 'metric' | 'imperial'
  theme: "dark",
  query: { type: "city", value: DEFAULT_CITY },
  current: null,
  forecast: null,
};

// ---------- DOM ----------
const els = {
  form: document.getElementById("searchForm"),
  input: document.getElementById("cityInput"),
  geoBtn: document.getElementById("geoBtn"),
  themeBtn: document.getElementById("themeToggle"),
  unitBtn: document.getElementById("unitToggle"),
  langBtn: document.getElementById("langToggle"),
  status: document.getElementById("statusMsg"),
  error: document.getElementById("errorMsg"),
  errorText: document.getElementById("errorText"),
  weatherSection: document.getElementById("weatherSection"),
  weatherIcon: document.getElementById("weatherIcon"),
  temp: document.getElementById("temp"),
  feelsLike: document.getElementById("feelsLike"),
  cityName: document.getElementById("cityName"),
  description: document.getElementById("description"),
  humidity: document.getElementById("humidity"),
  wind: document.getElementById("wind"),
  forecast: document.getElementById("forecast"),
};

// ---------- Helpers ----------
const t = (key) => TRANSLATIONS[state.lang][key] || key;

function celsiusToFahrenheit(c) {
  return (c * 9) / 5 + 32;
}

function formatTemp(celsius) {
  const value =
    state.unit === "imperial" ? celsiusToFahrenheit(celsius) : celsius;
  const unitLabel = state.unit === "imperial" ? "°F" : "°C";
  return `${Math.round(value)}${unitLabel}`;
}

function formatWind(metersPerSecond) {
  if (state.unit === "imperial") {
    return `${Math.round(metersPerSecond * 2.2369)} mph`;
  }
  return `${Math.round(metersPerSecond * 3.6)} km/h`;
}

function iconFor(main) {
  return `./images/${ICONS[main] || "clear.png"}`;
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : str;
}

function setStatus(text) {
  els.status.textContent = text || "";
  els.status.classList.toggle("is-loading", Boolean(text));
}

function showError(messageKey) {
  els.errorText.textContent = t(messageKey);
  els.error.style.display = "block";
  els.weatherSection.style.display = "none";
}

function hideError() {
  els.error.style.display = "none";
}

// ---------- Rendering ----------
function applyStaticText() {
  document.documentElement.lang = state.lang;

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", t(node.dataset.i18nAria));
  });

  if (els.error.style.display === "block") {
    els.errorText.textContent = t("error.notFound");
  }
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
}

function applyUnitDisplay() {
  els.unitBtn.dataset.unit = state.unit;
  els.unitBtn.setAttribute("aria-pressed", String(state.unit === "imperial"));
}

function renderCurrent(data) {
  els.cityName.textContent = `${data.name}, ${data.sys.country}`;
  els.temp.textContent = formatTemp(data.main.temp);
  els.feelsLike.textContent = `${t("weather.feelsLike")}: ${formatTemp(
    data.main.feels_like
  )}`;
  els.description.textContent = capitalize(data.weather[0].description);
  els.humidity.textContent = `${data.main.humidity}%`;
  els.wind.textContent = formatWind(data.wind.speed);
  els.weatherIcon.src = iconFor(data.weather[0].main);
  els.weatherIcon.alt = data.weather[0].description;

  els.weatherSection.style.display = "block";
  hideError();
}

function renderForecast(data) {
  // Group 3-hour entries by calendar date, keep min/max temp per day
  // and use the entry closest to local noon to represent that day's icon.
  const byDate = new Map();

  data.list.forEach((entry) => {
    const [date, time] = entry.dt_txt.split(" ");
    if (!byDate.has(date)) {
      byDate.set(date, { temps: [], noonEntry: entry, noonDiff: Infinity });
    }
    const day = byDate.get(date);
    day.temps.push(entry.main.temp);

    const hour = Number(time.split(":")[0]);
    const diff = Math.abs(hour - 12);
    if (diff < day.noonDiff) {
      day.noonEntry = entry;
      day.noonDiff = diff;
    }
  });

  const days = Array.from(byDate.entries()).slice(0, 5);

  els.forecast.innerHTML = "";
  days.forEach(([date, day]) => {
    const hi = Math.max(...day.temps);
    const lo = Math.min(...day.temps);
    const weekday = TRANSLATIONS[state.lang].days[new Date(date).getUTCDay()];

    const card = document.createElement("div");
    card.className = "forecast-day";
    card.innerHTML = `
      <p class="forecast-day-name">${weekday}</p>
      <img src="${iconFor(day.noonEntry.weather[0].main)}" alt="${
      day.noonEntry.weather[0].description
    }" />
      <p class="forecast-temps"><span class="hi">${formatTemp(
        hi
      )}</span><span class="lo">${formatTemp(lo)}</span></p>
    `;
    els.forecast.appendChild(card);
  });
}

function rerenderFromCache() {
  if (state.current) renderCurrent(state.current);
  if (state.forecast) renderForecast(state.forecast);
}

// ---------- Networking ----------
function buildUrl(base, query) {
  const url = new URL(base);
  url.searchParams.set("units", "metric");
  url.searchParams.set("lang", state.lang);
  url.searchParams.set("appid", API_KEY);

  if (query.type === "city") {
    url.searchParams.set("q", query.value);
  } else {
    url.searchParams.set("lat", query.lat);
    url.searchParams.set("lon", query.lon);
  }
  return url.toString();
}

async function fetchWeather(query, { quiet = false } = {}) {
  if (!quiet) setStatus(t("status.loading"));

  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(buildUrl(CURRENT_URL, query)),
      fetch(buildUrl(FORECAST_URL, query)),
    ]);

    if (currentRes.status === 404) {
      showError("error.notFound");
      return;
    }
    if (!currentRes.ok || !forecastRes.ok) {
      showError("error.generic");
      return;
    }

    const [currentData, forecastData] = await Promise.all([
      currentRes.json(),
      forecastRes.json(),
    ]);

    state.current = currentData;
    state.forecast = forecastData;
    state.query = query;

    renderCurrent(currentData);
    renderForecast(forecastData);
  } catch (err) {
    showError("error.generic");
  } finally {
    setStatus("");
  }
}

function locate({ silent = false } = {}) {
  if (!navigator.geolocation) {
    if (!silent) showError("error.geo");
    else fetchWeather({ type: "city", value: DEFAULT_CITY });
    return;
  }

  if (!silent) setStatus(t("status.locating"));

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      fetchWeather({
        type: "coords",
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
      });
    },
    () => {
      if (silent) {
        fetchWeather({ type: "city", value: DEFAULT_CITY });
      } else {
        setStatus("");
        showError("error.geo");
      }
    },
    { timeout: 6000 }
  );
}

// ---------- Events ----------
els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = els.input.value.trim();
  if (!city) return;
  fetchWeather({ type: "city", value: city });
});

els.geoBtn.addEventListener("click", () => locate());

els.themeBtn.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  applyTheme();
});

els.unitBtn.addEventListener("click", () => {
  state.unit = state.unit === "metric" ? "imperial" : "metric";
  applyUnitDisplay();
  rerenderFromCache();
});

els.langBtn.addEventListener("click", () => {
  state.lang = state.lang === "fr" ? "en" : "fr";
  applyStaticText();
  // Re-fetch so the API-provided description text comes back translated too.
  fetchWeather(state.query, { quiet: true });
});

// ---------- Init ----------
applyTheme();
applyStaticText();
applyUnitDisplay();
locate({ silent: true });
