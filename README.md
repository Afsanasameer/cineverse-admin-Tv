# Cineverse Admin

Web administration portal for managing the Cineverse Android TV application — catalog curation, TMDB import, custom stream URL overrides, featured titles, Kids Safe flags, TV notifications, and runtime settings.

## Tech Stack
- **Frontend:** React, Vite, JavaScript, Plain CSS, Fetch API, inline SVG
- **Backend:** Java, Spring Boot, Spring Data JPA, RestClient
- **Database:** H2 (local dev default), switchable to MySQL or PostgreSQL

## Project Modules
- **Auth** — Admin login API (`POST /api/auth/login`) and login screen
- **Core Shell** — Fixed sidebar layout, shared UI components, API client, and preview data fallback
- **Dashboard** — Live KPI summary, Featured TV preview, recent notifications, and system status
- **Catalog & Streams** — TMDB search/import, Add/Edit form, stream URL overrides, Featured & Kids Safe toggles
- **Notifications** — Broadcast alert composer, live Android TV HUD bell preview, and notification history table
- **Settings & Docs** — Runtime configuration editor, connectivity checks, and tabbed setup guide
- **TV Feed** — Public Android TV configuration endpoint (`GET /api/tv/home-config`)

## Prerequisites
- **Java 17+** and **Maven 3.8+**
- **Node.js 18+** and **npm**
- A **TMDB v3 API key** from [themoviedb.org](https://www.themoviedb.org/settings/api)

## How to Operate

### 1. Configure your TMDB API Key
Open `local.properties` in the project root (gitignored) and add your TMDB v3 key without quotes:
```properties
TMDB_API_KEY=your_tmdb_v3_api_key
```

### 2. Start the Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run
```
The API starts at `http://localhost:8080`.
- Default seeded admin login: `admin` / `admin123`
- H2 console: `http://localhost:8080/h2-console`
- Live TV feed endpoint: `http://localhost:8080/api/tv/home-config`

### 3. Start the Frontend (React + Vite)
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL shown by Vite (usually `http://localhost:5173`) and sign in.

### 4. Switch Between Preview Data and Real Data
Open `frontend/src/api/adminApi.js` (line 11):
```js
const ENABLE_MOCK_FALLBACK = false;
```
- Set to `false` for **live mode** (real Spring Boot database and real error messages).
- Set to `true` for **dummy preview mode** (loads sample data from `frontend/src/api/mockData.js` if the backend is offline or returns empty `[]` lists).

### 5. Curate Content & Send Alerts to Android TV
1. **Catalog & Streams:** Search TMDB, click **+ Import**, optionally add a custom `.mp4`/`.m3u8` stream URL (blank falls back to `sample-30s.mp4`), toggle **Featured** or **Kids Safe**, and save.
2. **Notifications:** Compose a title and message, preview it inside the live Android TV HUD overlay, and click **Send Notification**.
3. **Settings & Docs:** Update `tmdb.apiKey` or `tv.appName` dynamically without rebuilding.

### 6. Connect the Android TV App
- On the Android TV emulator, `http://10.0.2.2:8080/` maps to your host machine's `http://localhost:8080/`.
- The TV app calls `GET /api/tv/home-config` to read active `notifications` and `streamOverrides`.

## Switching Databases
Update `backend/src/main/resources/application.properties` and add the matching JDBC driver in `backend/pom.xml` to switch from H2 to MySQL or PostgreSQL.

## Build Check
```bash
cd frontend
npm run build
```
