# OSM Maxspeed — Home Frontend

Next.js 16 App Router frontend for the OSM Maxspeed project. Provides the home page with statistics, edition, and wiki links, plus a navigation bar.

## Features

- **Home page**: Big title, description, and 3 cards
  - **Statistics** → `/statistics`
  - **Edition** → `/edition`
  - **Wiki** → OpenStreetMap wiki maxspeed page (external, opens in new tab)
- **Navigation bar**: Home, Statistics, Edition, Wiki (external), Login
- **Styling**: Bootstrap 5 via `react-bootstrap`
- **Deployment**: Docker multi-stage build with Next.js standalone output

## Installation

```bash
# Install dependencies
npm install
```

## Usage

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

### Production build (local)

```bash
npm run build
npm start
```

## Deployment (Docker)

A multi-stage Dockerfile is provided for production deployment.

### Build the image

```bash
docker build -t osm-maxspeed-home .
```

### Run the container

```bash
docker run -d -p 3000:3000 --name osm-maxspeed-home osm-maxspeed-home
```

The app will be available at `http://localhost:3000`.

### Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `production` | Node.js environment |
| `PORT` | `3000` | Port the app listens on |
| `HOSTNAME` | `0.0.0.0` | Host the app binds to |
