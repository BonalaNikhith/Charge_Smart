# ChargeSmart

ChargeSmart is a MERN-style EV charging station finder. It lets users create an account, search for nearby charging stations in India, filter by connector type, save favorite stations, sort results, and switch between day and night dashboard themes.

## Features

- Search EV chargers by city and distance.
- Display stations on an interactive MapLibre/OpenStreetMap map.
- Filter stations by connector type.
- Sort results by live status, free charging, or station name.
- Save favorites for the current browser session.
- Toggle between day and night dashboard themes.

## Setup

1. Install frontend dependencies:

```sh
npm install
```

2. Install backend dependencies:

```sh
cd Database
npm install
```

3. Configure frontend environment variables in `.env`:

```env
REACT_APP_OCM_API_KEY=your_open_charge_map_api_key
REACT_APP_GOOGLE_MAPS_EMBED_API_KEY=optional_google_maps_key
```

4. Configure backend variables in `Database/config.env`.

## Run

Start the backend:

```sh
cd Database
npm start
```

Start the frontend from the project root:

```sh
npm start
```

Frontend runs on `http://localhost:3000` and the backend runs on `http://localhost:3001`.

## Test

```sh
npm test -- --watchAll=false
```
