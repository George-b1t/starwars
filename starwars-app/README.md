This is the Next.js frontend for the Starwars Challenge. It talks to the backend at `/api` (when proxied) or directly to the API service at http://localhost:8000.

### Run with Docker Compose

From the repository root:

```bash
docker compose up -d
```

The app will be available at http://localhost:3000

### Local development

If you want to run the Next.js app locally without Docker:

```bash
cd starwars-app
npm install
npm run dev
```

Open http://localhost:3000 to view the app.
