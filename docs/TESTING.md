# OrbitGuard Testing Checklist

Use this before sharing the project publicly.

## Local Setup

1. Install Node.js from https://nodejs.org/en.
2. Open Terminal in the OrbitGuard folder.
3. Run:

```bash
npm install
npm start
```

If `npm` is not available yet, run directly:

```bash
node server.mjs
```

Open:

```text
http://localhost:4173
```

## Browser Checks

- Desktop Safari
- Desktop Chrome
- Desktop Firefox
- iPhone Safari
- Android Chrome

The app should:

- Load the OrbitGuard logo and favicon
- Show current CelesTrak object counts
- Render the 3D orbit visualizer with colored Earth land/ocean, cloud layer, orbit rings, density points, and 3D object models
- Switch the 3D visualizer environment between Earth Orbit, Moon Orbit, Mars Orbit, Solar Weather, and Solar System View
- Switch between Soft Blue, Deep Space, Light, High Contrast, and Custom themes
- Save display settings after refresh
- Keep controls readable on phone width
- Switch between all six modes
- Avoid text overlapping controls

## Display Settings Test

Click `Display` in the top bar.

Expected:

- Display settings open in a right-side drawer instead of taking up space in the main page
- `Theme` changes the full app palette without hiding text
- `Accent`, `Background`, and `Text contrast` switch the selector to `Custom`
- `Chart colors` changes dashboard bar/timeline colors
- 3D object color inputs change payload, debris, rocket-body, simulated, and other object dots
- `Reduce motion`, `Larger text`, and `High contrast` apply immediately and remain after refresh
- Close button hides the drawer

## Solar System Mode Test

Open the dashboard and use the `Environment` selector above the 3D viewer.

Expected:

- `Earth Orbit` shows the live catalog points, debris, rocket bodies, and Earth orbit rings
- `Moon Orbit` shows the Moon, Earth in the distance, lunar orbit rings, relay satellites, a Gateway-style marker, and lunar sustainability cards
- `Mars Orbit` shows Mars, Phobos, Deimos, relay satellites, a transfer arc, and one-way communication delay
- `Solar Weather` shows the Sun, solar wind particles, Earth/magnetosphere marker, and Kp/F10.7-related sustainability messaging
- `Solar System View` shows a lightweight solar system overview with planets, labels, orbit rings, and mission arcs
- Switching back to `Earth Orbit` restores the live CelesTrak object visualization

## Encyclopedia Test

Open the `Encyclopedia` tab.

Expected:

- The page shows 200 topics across 10 categories
- Search filters the topic cards
- Category cards and the category dropdown filter the same topic list
- Selecting `Kessler Syndrome` shows an article preview
- `Generate / Load Article` creates a 280-340 word article and caches it locally
- `Run Fact Checker` shows live OrbitGuard catalog checks such as tracked objects and debris counts
- Related topic chips switch the selected article
- Download Topic Index and Download Article save JSON files

## Time Machine Test

Open the `Time Machine` tab.

Input:

```text
Selected year: 2005
Object toggles: Payloads, Debris, Rocket bodies, Other hardware all enabled
```

Expected:

- Past card changes to `2005 Orbit`
- Current card stays on the current catalog year
- Comparison table shows positive changes for total objects and LEO objects
- 3D orbit view updates to the selected year
- Drag rotates the globe, scroll/pinch zooms, and the object points remain visible
- Download Comparison saves a JSON report with selected year, current year, and change values

## Launch Simulator Test 1

Input:

```text
Mission name: Test LEO Mission
Satellites: 24
Altitude: 550
Inclination: 53
Expected lifetime: 5
Deployment fragments: 0
Rocket body remains: No
Deorbit plan: Yes
```

Expected:

- Orbit class: LEO
- Altitude band: 500-600 km
- Objects added: 24
- Moderate/low sustainability impact
- Report mentions deorbit planning as a positive factor
- Immersive Launch Sequence starts at ignition, advances through liftoff, and updates altitude, velocity, stage, and deployed-satellite telemetry
- Restart returns the sequence to T+00:00, and the mission-time slider scrubs through all 11 phases
- Mission Comparison Arena shows ranked missions, summary cards, preset buttons, and a selected mission report card

## Weather Ops Test

Open the `Weather Ops` tab.

Expected:

- Kp, F10.7, solar wind, drag multiplier, and active-alert cards load from the API
- Altitude Band Impact shows multiple LEO bands with density multipliers
- Solar Cycle chart renders an F10.7 timeline
- Starlink 2022 case study shows 49 launched and 38 reentered
- Ground Station Monitor defaults to Goldstone and shows weather, rain rate, cloud cover, wind, visibility, Ka-band attenuation, optical score, antenna status, and laser comm status
- Changing preset station updates the selected station card
- Entering custom coordinates loads a custom ground station
- Download Weather Snapshot saves JSON

## Launch Simulator Test 2

Input:

```text
Mission name: Bad LEO Mission
Satellites: 80
Altitude: 900
Inclination: 98
Expected lifetime: 20
Deployment fragments: 25
Rocket body remains: Yes
Deorbit plan: No
```

Expected:

- Higher risk than Test 1
- Lower sustainability grade
- Warnings or recommendations about long lifetime, fragments, missing deorbit plan, and rocket body disposal
- Launch visualization updates the deployed-satellite count to match the scenario input while still limiting visual objects for performance
- Clicking `Add Current Mission` adds the bad scenario to the arena and ranks it below cleaner alternatives

## Mission Comparison Arena Test

Open the `Launch Impact Simulator` tab.

Expected:

- `Load Presets` restores clean LEO, rideshare, high-persistence, and relay profiles
- `Add Current Mission` snapshots the current form inputs into the comparison table
- The table ranks lower-risk missions above higher-risk missions
- `Report` changes the selected report card without changing the form
- `Use` loads that scenario into the launch simulator form and updates launch results
- `Remove` deletes one row without breaking the ranking
- `Download Comparison Report` saves a JSON file with rankings, category scores, badges, strengths, weaknesses, and methodology

## Download Checks

Click:

- Download Data CSV
- Download Data JSON
- Download Google Earth KML from the dashboard
- Download Google Earth KML from Time Machine
- Download Comparison
- Download Topic Index
- Download Article
- Download Comparison Report
- Download Launch Simulation
- Download Simulation CSV
- Download Sustainability Report

Expected:

- Files download in the browser
- JSON files open cleanly
- CSV files open in Numbers, Excel, or Google Sheets
- KML files import into Google Earth as altitude-aware educational orbit markers

## API Checks

Open these in the browser:

```text
http://localhost:4173/api/v1/health
http://localhost:4173/api/v1/catalog/live-status
http://localhost:4173/api/v1/summary
http://localhost:4173/api/v1/objects?band=500-600&type=debris&limit=5
http://localhost:4173/api/v1/time-machine?year=2005
http://localhost:4173/api/v1/encyclopedia/topics
http://localhost:4173/api/v1/encyclopedia/article?id=kessler-syndrome
http://localhost:4173/api/v1/weather/space
http://localhost:4173/api/v1/weather/ground?station=goldstone
http://localhost:4173/api/v1/weather/ground?station=all
http://localhost:4173/api/v1/sustainability?satellites=24&altitude=550&inclination=53&rocketBodyRemains=false
```

Expected:

- JSON appears in the browser
- `health.ok` is `true`
- `catalog/live-status` returns local and live CelesTrak record counts
- `summary` includes catalog counts
- `objects` returns matching records
- `time-machine` returns selected year, current year, and change values
- `encyclopedia/topics` returns 200 topics and 10 categories
- `encyclopedia/article` returns generated article content, word count, and topic metadata
- `weather/space` returns Kp, F10.7, solar wind, altitude impacts, and solar-cycle fields
- `weather/ground` returns a station, current conditions, and operations scoring
- `sustainability` returns an `impact` object

## Polish And Performance Checks

Expected:

- Home opens without a blocking intro. Its orbits can be paused and start paused with reduced motion enabled.
- Previous and Next cycle through the five featured spacecraft. Selecting a spacecraft shows its catalog details. Escape closes the dialog.
- Each catalog counter opens the matching filtered dashboard with the same object count.
- A direct link such as `/#replay` survives a reload. Back and Forward restore the previous workspace.
- Scrubbing to the same replay time restores the same flight path and objects. Pause freezes the entire scene.
- Home, Dashboard, Mission Design Studio, Simulator, Reports, and About stay inside the viewport with no horizontal scrolling
- The Display drawer opens from the right, closes cleanly, and does not permanently cover the main navigation
- Mission Design Studio's 3D preview remains locked inside its card instead of expanding down the page
- Mission Replay and Space Traffic Control canvases keep the same pixel size after 5-10 seconds and after reopening the mode
- Launch Simulator canvas stays inside its viewport without stretching the page
- Switching tabs does not create duplicate canvases or obvious repeated animation loops
- Background star effects pause when the tab is hidden and resume when it is visible again
- Dashboard, simulator, replay, studio, and traffic animation loops pause when the browser tab is hidden
- Desktop, tablet, and phone widths keep text readable without giant controls or overlapping panels
- Browser console shows no new errors after navigating through all modes

## Direct tool pages and guides

Run `npm run check` and `npm run test:pages`. The latter builds the site and checks generated tool metadata, JSON-LD syntax, canonical URLs, sitemap coverage, the 404 document and preservation of Google's verification file.

Browser checks completed for this update at 1366px and 390px: direct tool entry, studio-to-simulator transfer, no horizontal overflow, and stable studio canvas dimensions. All 15 sitemap pages have readable headings with JavaScript disabled. The local unknown-page response returns HTTP 404. No browser page errors appeared during these checks. This is not a full performance benchmark or a guarantee of indexing.

After publishing, check `/orbit-dashboard`, `/mission-design-studio`, `/launch-impact-simulator`, `/guides/`, `/sitemap.xml` and a nonexistent URL. The two descriptive aliases redirect to the dashboard rather than duplicating it. Existing `/#studio` and other hash bookmarks remain supported.

In Search Console, keep the existing sitemap submission, inspect the new canonical tool URLs and request indexing when quota permits. Do not change sitemap dates on every build unless content actually changes. Ranking and indexing are Google's decisions, not testable build guarantees.
