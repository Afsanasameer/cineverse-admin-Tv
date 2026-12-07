# Cineverse Admin

Web admin portal for managing Cineverse Android TV curated titles, stream URLs, and viewer notifications.

## Stack

- **Frontend**: React (Vite) + CSS (`fetch`)
- **Backend**: Java 21 + Spring Boot (Maven, Spring Web, Spring Data JPA)
- **Database**: H2 for local development (configurable for MySQL or PostgreSQL in `backend/src/main/resources/application.properties`)

## Run Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs on `http://localhost:8080`.

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.
