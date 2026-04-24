# ChessScope Frontend

Next.js frontend for ChessScope, a Chess.com analytics dashboard with player stats, result charts, country matchups, and an interactive 3D/2D world view.

## Tech Stack

- Next.js 16
- React 19
- Tailwind CSS 4
- Recharts
- react-globe.gl
- D3 geo utilities

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Backend API

By default, the app calls the deployed ChessScope backend:

```txt
https://chessscope-production.up.railway.app
```

To override it locally or in deployment, set:

```bash
CHESSSCOPE_API_URL=https://your-api-url.example.com
```

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Deployment

This app is ready for Vercel. Use:

- Build command: `npm run build`
- Install command: `npm install`
- Environment variable: `CHESSSCOPE_API_URL`
