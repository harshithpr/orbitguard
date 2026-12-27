<p align="center">
  <img src="public/logo.svg" alt="OrbitGuard logo" width="96">
</p>

<h1 align="center">OrbitGuard</h1>

<p align="center">
  <strong>Orbital Risk Intelligence Platform</strong><br>
  Explore Earth orbit. Compare missions. Understand the debris they leave behind.
</p>

<p align="center">
  <a href="https://orbitguard.space"><strong>Launch OrbitGuard at orbitguard.space</strong></a>
  · <a href="docs/API.md">API Docs</a>
  · <a href="docs/ROADMAP.md">Roadmap</a>
  · <a href="docs/TESTING.md">Testing</a>
  · <a href="https://orbitguard.space/guides/">Learning Guides</a>
</p>

<p align="center">
  <a href="https://orbitguard.space">
    <img alt="Live Demo" src="https://img.shields.io/badge/Live%20Demo-orbitguard.space-38bdf8?style=for-the-badge">
  </a>
</p>

<p align="center">
  <img alt="Vercel" src="https://img.shields.io/badge/deployed%20on-Vercel-black">
  <img alt="Status" src="https://img.shields.io/badge/status-active-60a5fa">
  <img alt="JavaScript" src="https://img.shields.io/badge/made%20with-JavaScript-f7df1e">
  <img alt="Data" src="https://img.shields.io/badge/data-CelesTrak%20%2B%20NOAA-93c5fd">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue">
</p>

![OrbitGuard homepage with spacecraft spotlight and catalog snapshot](assets/homepage-current.webp)

## Overview

OrbitGuard is a space sustainability web app for exploring how satellite launches, debris, rocket bodies, altitude bands, and space weather affect the long-term safety of Earth orbit. It uses public orbital catalog data and educational simulation models to turn orbital risk into something visible, interactive, and easier to understand.

OrbitGuard is an independent educational project, not an operational collision-avoidance product. Catalog records come from public sources; mission scores, trajectories and conjunction scenarios are illustrative models, not flight-safety predictions.

## Start Exploring

| Your question | Open |
| --- | --- |
| What is in Earth orbit? | [Orbit Dashboard](https://orbitguard.space/orbit-dashboard) |
| Which mission design fits my priorities? | [Mission Design Studio](https://orbitguard.space/mission-design-studio) |
| What changes when I launch a constellation? | [Launch Simulator](https://orbitguard.space/launch-impact-simulator) |
| How does a mission unfold? | [Mission Replay](https://orbitguard.space/#replay) |
| What do these results mean? | [Guides and model limitations](https://orbitguard.space/guides/) |

## Key Features

### Tools and learning

- [Orbit dashboard](https://orbitguard.space/orbit-dashboard): catalog filters and educational 3D visualization.
- [Mission Design Studio](https://orbitguard.space/mission-design-studio): template-based tradeoff comparisons.
- [Launch impact simulator](https://orbitguard.space/launch-impact-simulator): scenario analysis, not a validated flight trajectory.
- [Guides](https://orbitguard.space/guides/): ten concise explanations and exercises, including orbit regions, conjunction assessment and end-of-life assumptions.

The public website is **[orbitguard.space](https://orbitguard.space/)**. Each tool opens directly, with supporting guides that explain its assumptions and limitations.

### Interactive workspace

- **Spacecraft Spotlight** with the ISS, Hubble, Landsat 8, Tiangong and NOAA 20. The orbital paths are illustrative. Altitude, inclination and orbital period come from the dated CelesTrak snapshot.
- **Catalog shortcuts** that open filtered dashboard views. The small charts group objects still in the catalog by launch year, not past annual totals.
- **Autonomous Mission Design Studio** for generating satellite mission architectures, comparing tradeoffs, previewing orbit designs, saving scenarios, and exporting reports.
- **Live Orbit Dashboard** for exploring CelesTrak catalog summaries, object classes, crowded altitude shells, risk bands, and a 3D Earth orbit viewer.
- **Launch Impact Simulator** for testing satellite count, altitude, inclination, mission lifetime, fragments, deorbit planning, and rocket-body disposal.
- **[Mission Replay](https://orbitguard.space/#replay)** with a scrubbable flight path, payload deployment, risk changes and a downloadable mission autopsy.
- **Space Traffic Control Center** for simulated conjunction alerts, avoidance maneuvers, orbital health maps, traffic forecasts, operator views, and command logs.
- **Weather Ops** for NOAA space-weather data and ground-station weather effects on drag, communications, optical tracking, and laser-link reliability.
- **Space Encyclopedia** with 200 curated aerospace topics, search/filtering, on-demand article generation, browser caching, and live-data fact checks.
- **Exports** for JSON, CSV, KML, and TXT reports across major app modes.

## Screenshots

Captured from [orbitguard.space](https://orbitguard.space/). Interactive scenes illustrate mission concepts; they are not operational flight predictions.

| Mission Replay | Mission Design Studio |
| --- | --- |
| ![Mission replay with Earth, deployment paths and mission telemetry](assets/mission-replay-current.webp) | ![Mission Design Studio comparing constellation options](assets/mission-design-studio-current.webp) |

| Orbit Dashboard | Launch Simulator |
| --- | --- |
| ![Orbit dashboard with catalog filters and orbital visualization](assets/dashboard-current.webp) | ![Launch sequence with spacecraft deployment and telemetry](assets/launch-simulator-current.webp) |

| Space Traffic Control | Social Preview |
| --- | --- |
| ![Space Traffic Control with orbital risk shells and simulated alerts](assets/traffic-control-current.webp) | ![OrbitGuard social preview](assets/social-preview.png) |

## Social Preview

OrbitGuard includes a ready-to-upload GitHub social preview image:

```text
assets/social-preview.png
```

The live site also uses this same branded preview for OpenGraph and Twitter/X cards:

```text
https://orbitguard.space/public/og-image.png
```

## Practical Guides

Lightweight pages that explain the tools, assumptions and limitations without loading the 3D workspace:

- [Satellite mission design](https://orbitguard.space/guides/satellite-mission-design.html)
- [Orbital debris risk](https://orbitguard.space/guides/orbital-debris-risk.html)
- [Launch impact simulation](https://orbitguard.space/guides/launch-impact-simulation.html)
- [Space sustainability](https://orbitguard.space/guides/space-sustainability.html)

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **3D / Canvas:** Three.js, procedural canvas graphics, lightweight generated geometry
- **Backend / Local API:** Node.js
- **Data:** CelesTrak SATCAT, NOAA SWPC, educational mission and weather models
- **Deployment:** Vercel static hosting with lightweight API routes
- **Exports:** JSON, CSV, KML, TXT
- **Brand System:** Space Grotesk, Orbitron, JetBrains Mono, Sacramento signature accent

## How To Run Locally

```bash
git clone https://github.com/harshithpr/orbitguard.git
cd orbitguard
npm install
npm run build
npm start
```

Then open:

```text
http://localhost:4173
```

The app is meant to run through the local server or the live Vercel URL. Opening `index.html` directly with `file://` can limit browser fetch/API behavior.

## Update The Orbital Dataset

```bash
npm run update-data
```

This downloads public CelesTrak SATCAT data, filters usable non-decayed Earth-orbiting objects, and writes:

```text
data/orbitguard-data.json
```

OrbitGuard also includes a scheduled GitHub Actions workflow that refreshes this catalog every day and pushes the changed dataset when CelesTrak has new records. The website header includes a CelesTrak status button that checks a lightweight OrbitGuard API endpoint against the live public SATCAT feed when visitors want to verify freshness.

## API Preview

```text
GET  /api/v1/health
GET  /api/v1/catalog/live-status
GET  /api/v1/summary
GET  /api/v1/objects?band=500-600&type=debris
GET  /api/v1/bands?size=100
GET  /api/v1/time-machine?year=2005
GET  /api/v1/weather/space
GET  /api/v1/sustainability?satellites=24&altitude=550&inclination=53
POST /api/v1/simulate
```

See [docs/API.md](docs/API.md) for full endpoint details.

## About The Creator

OrbitGuard was built by **Harshith Pranav Praveen**, a high school student interested in aerospace engineering, physics, mathematics, engineering design, and software development. The project connects orbital mechanics, public space data, mission simulation, and space sustainability into one interactive platform.

## Roadmap

- Add SGP4 propagation from live GP/TLE data
- Add PDF exports for mission and traffic reports
- Improve the 3D orbit viewer with stronger level-of-detail controls
- Add historical debris-event replay datasets
- Add a Kessler cascade simulator
- Add satellite pass prediction by user location
- Expand space-weather integration with stronger drag modeling
- Replace educational drag scaling with a full atmospheric-density model

## Credits

- Launch vehicle: [Falcon9 Launch by Space Radar](https://www.spaceradar.ai/assets/index.html), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted staging, scale and materials; see [asset credits](public/models/CREDITS.md). No SpaceX affiliation or endorsement.

- Planet maps: [Solar System Scope / INOVE](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Resized to 1024 pixels and converted to WebP. These are illustrative composite maps, not live observations.

- Public orbital catalog data: [CelesTrak](https://celestrak.org/)
- Space-weather data: NOAA Space Weather Prediction Center
- 3D rendering: Three.js
- Earth surface: [Three.js Earth atmosphere texture](https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg), compressed for the web.
- Interface icons: [Lucide](public/lucide-LICENSE.txt). Self-hosted fonts and licenses are in [public/fonts](public/fonts).
- Built and maintained by Harshith Pranav Praveen

## Final Testing Checklist

Before sharing a new version publicly:

- Run `npm run update-data` when you want a fresh local CelesTrak snapshot
- Run `npm run check`
- Run `npm run build`
- Open the local site at `http://localhost:4173`
- Check spacecraft details, pause/resume, filtered catalog shortcuts, navigation, display settings, 3D previews and exports
- Confirm `/api/v1/health` and `/api/v1/catalog/live-status` return healthy JSON
- Check desktop and mobile widths for overflow, overlapping text, and oversized controls
- Check the browser console for new errors
- Confirm the live Vercel URL updates after pushing to GitHub
- Submit `https://orbitguard.space/sitemap.xml` in Google Search Console when the site is ready to index

## License

MIT License. See [LICENSE](LICENSE).
