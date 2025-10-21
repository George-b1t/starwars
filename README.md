# Starwars Challenge

Small demo showing a Next.js frontend (`starwars-app`) and a NestJS backend (`starwars-api`) wired together with Redis. Use Docker Compose to run everything locally.

## Quick start

Run the whole project with Docker Compose:

```bash
docker compose up -d
```

This will start 3 services:

- redis -> port 6379
- api (NestJS) -> port 8000
- app (Next.js) -> port 3000

Visit the UI at: http://localhost:3000

The API base is: http://localhost:8000
