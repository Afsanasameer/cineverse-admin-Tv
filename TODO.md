# Cineverse Admin — To-Do List

## 1. Backend Core & Database (`backend/`)
- [x] Configure `pom.xml` (Spring Boot, Spring Web, Spring Data JPA, H2 + MySQL/PostgreSQL driver comments).
- [x] Configure `application.properties` (H2 local dev + MySQL/PostgreSQL switch template).
- [x] Create JPA entities in `model/`: `AdminUser`, `CuratedTitle`, `AdminNotification`, `AppSetting`.
- [x] Create Spring Data JPA repositories in `repository/`.

## 2. Backend Services & Controllers (`backend/`)
- [x] Implement `AuthService` + `DataInitializer` (default `admin` user) + `AdminAuthController` (`POST /api/auth/login`).
- [x] Implement `CatalogService` + `AdminCatalogController` (`/api/admin/catalog`).
- [x] Implement `NotificationService` + `AdminNotificationController` (`/api/admin/notifications`).
- [x] Implement `TmdbProxyService` + `AdminTmdbController` (`GET /api/admin/tmdb/search`).
- [x] Implement `AppSetting` CRUD in `AdminSettingsController` (`/api/admin/settings`).
- [x] Implement `TvConfigService` + `TvConfigController` (`GET /api/tv/home-config`).

## 3. Frontend API & Layout (`frontend/src/`)
- [x] Create `api/adminApi.js` for all `fetch()` calls.
- [x] Create `components/Sidebar.jsx` + `styles/sidebar.css` & `styles/global.css`.
- [x] Wire `App.jsx` layout shell.

## 4. Frontend Feature Pages & Styles (`frontend/src/pages/` & `styles/`)
- [x] `LoginPage.jsx` + `styles/login.css`
- [x] `DashboardPage.jsx` + `styles/dashboard.css`
- [x] `CatalogPage.jsx` + `styles/catalog.css`
- [x] `NotificationsPage.jsx` + `styles/notifications.css`
- [x] `SettingsPage.jsx` + `styles/settings.css` (app configuration + built-in documentation)

## 5. Verification & Integration
- [x] Verify `mvn test-compile` and `npm run build`.
- [ ] Test end-to-end with the `CINEVERSE` Android TV app (`GET /api/tv/home-config`).
