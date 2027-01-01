# TripMate — Travel Planner
A frontend-only travel planner.

## Features
Destination search and filters, favorites, trip create/edit/duplicate/delete, daily itinerary, budget with chart, packing list, JSON export/import.

## Stack
React, Vite, React Router, Recharts, Lucide, plain CSS.

## Run
Needs Node.js 18+. No environment variables.

    npm install
    npm run dev

## Images
Add your own licensed photos as `public/images/<destination-id>.jpg` (ids are in `src/data.js`). A gradient shows until then.

## Deploy
Netlify or Vercel: build `npm run build`, output `dist`. `public/_redirects` handles routes on Netlify. On Vercel, add a rewrite to `/index.html` if deep links return 404.

## Limitations
Data is stored in this browser's LocalStorage: no accounts or sync. Destination data is curated sample data. No exchange rates.

## Screenshots
_To be added._
