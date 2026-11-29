# Art Gallery App Frontend

## Overview

The Art Gallery frontend is a React + TypeScript + Vite single-page application for creating and managing artists and paintings. Data is persisted through the Rails API backed by Neon PostgreSQL.

## Development

```bash
npm install
npm run dev
```

The API base URL is configured with `VITE_API_BASE_URL`. For local development it defaults to `http://localhost:3000/api`.

## Production API

The Vercel production environment sets `VITE_API_BASE_URL` to the production Rails API base. API modules append the versioned resource paths such as `/v1/artists` and `/v1/paintings`.

## Build

```bash
npm run build
```

The build performs TypeScript validation before Vite creates the production bundle.
