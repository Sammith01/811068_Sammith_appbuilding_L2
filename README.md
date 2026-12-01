# ClimaScope — Weather Intelligence App

A responsive, modern Weather Intelligence web application built with React, TypeScript, Tailwind CSS, and Vite. It delivers real-time atmospheric conditions, 7-day forecasts, interactive temperature and precipitation trend charts, and rule-based daily planning recommendations powered strictly by the public Open-Meteo REST APIs.

## Features

- **City Search & Multi-Match Selection**: Instant search with preset quick-select locations (`Chennai`, `London`, `Tokyo`, `New York`), default startup on `Chennai`, and disambiguation selection displaying city name, administrative region, and country when multiple matches are returned.
- **Current Weather Dashboard**: Displays location coordinates, local date and time in the destination timezone, current temperature (°C), apparent "feels like" temperature, decoded WMO weather condition & icon, relative humidity (%), wind speed (km/h), and precipitation (mm).
- **7-Day Forecast Cards**: Clean daily forecast grid showing weekday, date, weather icon, condition label, min/max temperature range, and maximum precipitation probability (%).
- **Interactive Weather Trends Chart**: Custom responsive SVG dual-axis chart visualizing 7-day daily max/min temperature curves with thermal range shading and precipitation probability bars, complete with interactive hover/click day inspection and metric filtering.
- **Smart Planning Recommendations**: Rule-based advisories tailored to real weather data (hydration & sun protection alerts above 32°C, rain/umbrella advisories above 50% precipitation probability, wind warnings above 25 km/h, and optimal outdoor activity windows).
- **Resilient States**: Skeleton loading placeholders, user-friendly `"City not found. Please check the spelling and try another location."` banner, and network error handling with retry support.

## Open-Meteo API Usage

This application requires **zero API keys, secrets, or backend proxies** and communicates directly with two free, public Open-Meteo REST endpoints:

1. **Geocoding API** (resolves city names to coordinates and regions):
   ```
   https://geocoding-api.open-meteo.com/v1/search?name={city}&count=5&language=en&format=json
   ```
2. **Forecast API** (fetches current conditions and 7-day daily forecast with automatic local timezone):
   ```
   https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto
   ```

## Local Setup

### Prerequisites
- Node.js 18+ and npm

### Commands

```bash
# Install dependencies
npm install

# Start the Vite development server (port 3000)
npm run dev

# Type-check the codebase
npm run lint

# Build production assets into dist/
npm run build

# Preview the production build locally
npm run preview
```

## Deployment: Google AI Studio → GitHub → Cloudflare Pages

1. **Export from Google AI Studio to GitHub**:
   - In Google AI Studio, click **Save to GitHub** (or download the project archive and push it to a new GitHub repository).
   - Verify that `public/_redirects` (`/* /index.html 200`) and `package.json` are committed in the repository root.

2. **Connect GitHub Repository to Cloudflare Pages**:
   - Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and navigate to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
   - Select your GitHub repository and authorize Cloudflare Pages.

3. **Configure Build Settings**:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Environment variables**: None required (Open-Meteo endpoints are public and require no keys).

4. **Deploy**:
   - Click **Save and Deploy**. Cloudflare Pages builds the static bundle into `dist/` and copies `public/_redirects` automatically so client-side refreshes always resolve cleanly to `/index.html`.
