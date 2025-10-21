## starwars-api

This is the backend for the Starwars Challenge. It's a small NestJS service that proxies the public SWAPI and keeps a few stats.

When run via the repository `docker-compose.yml`, the service is built from `./starwars-api` and published on port 8000.

### Run with Docker Compose

From the repository root:

```bash
docker compose up -d
```

The api will be available at http://localhost:8000

### API endpoints

Public endpoints provided by this service:

- GET /people?search=<query>  — list people (forwarded to SWAPI)
- GET /people/:id              — get person details
- GET /films?search=<query>   — list films
- GET /films/:id              — get film details
- GET /stats                  — latest stats snapshot

### Local development (optional)

If you prefer to run locally without Docker:

1. Install dependencies

```bash
npm install
```

2. Copy or create `.env` if needed (the docker-compose points at `starwars-api/.env`).

3. Start in watch mode:

```bash
npm run start:dev
```

The default NestJS port is 8000 in this project.
