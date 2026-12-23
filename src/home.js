const byId = (id) => document.getElementById(id);

const missions = [
  [25544, "ISS", "International Space Station", "A crewed laboratory for research in microgravity."],
  [20580, "Hubble", "Hubble Space Telescope", "A telescope observing the universe from above most of Earth's atmosphere."],
  [39084, "Landsat 8", "Landsat 8", "An Earth observation mission mapping changes in land, water and vegetation."],
  [48274, "Tiangong", "Tiangong · Tianhe", "The core module of China's crewed space station."],
  [43013, "NOAA 20", "NOAA 20", "A polar-orbiting satellite observing weather and environmental conditions."]
];

function plotLaunchYears(button, objects, year) {
  const counts = Array(25).fill(0);
  const firstYear = year - counts.length + 1;
  for (const object of objects) {
    const offset = object.launchYear - firstYear;
    if (offset >= 0 && offset < counts.length) counts[offset]++;
  }

  const max = Math.max(1, ...counts);
  const path = counts.map((count, i) => (i === 0 ? "M" : "L") +
    (2 + 104 * i / (counts.length - 1)).toFixed(1) + " " + (36 - 32 * count / max).toFixed(1)).join(" ");
  const id = "plot-" + button.dataset.view.replace("/", "");
  button.title = `Objects still in the catalog by launch year, ${firstYear} to ${year}. Open the filtered dashboard.`;
  button.querySelector("strong").textContent = objects.length.toLocaleString("en-US");
  button.querySelector("svg.history-line").innerHTML = `
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="currentColor" stop-opacity=".39"/>
      <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
    </linearGradient></defs>
    <path d="${path} V40 H2 Z" fill="url(#${id})"/>
    <path d="${path}" stroke="currentColor" stroke-width="1.8" fill="none"
      stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/>`;
}

// Orthographic projection of illustrative circular paths. The far side is
// occulted by the globe. SATCAT alone cannot locate a spacecraft in real time.
const tracks = [
  { radius: 1.55, tilt: -.38, depth: .32, color: "#79d8ff" },
  { radius: 1.42, tilt: .38, depth: .38, color: "#88aaff" },
  { radius: 1.18, tilt: -.84, depth: .44, color: "#51bcff" }
];

function drawPaths(canvas, elapsed, selected) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const unit = canvas.width / 768;
  const radius = 240;
  ctx.setTransform(unit, 0, 0, unit, canvas.width * .493, canvas.height * .497);
  ctx.clearRect(-400, -270, 800, 540);

  tracks.forEach(({ radius: scale, tilt, depth, color }, index) => {
    const a = radius * scale;
    const b = a * depth;
    const focus = selected % tracks.length === index;
    const speed = .068 + index * .019;

    ctx.save();
    ctx.rotate(tilt);
    const limit = Math.asin(Math.sqrt((a * a - radius * radius) / (a * a - b * b)));
    ctx.beginPath();
    ctx.ellipse(0, 0, a, b, 0, -limit, Math.PI + limit);
    ctx.lineWidth = focus ? 1.45 : 1;
    ctx.strokeStyle = color;
    ctx.globalAlpha = focus ? .88 : .58;
    ctx.stroke();
    ctx.globalAlpha = 1;

    for (let i = 0; i < 5; i++) {
      const theta = (elapsed * speed + (i + .25 + index * .48) * Math.PI * .4) % (Math.PI * 2);
      const x = a * Math.cos(theta);
      const y = b * Math.sin(theta);
      if (y < 0 && Math.hypot(x, y) < radius) continue;

      ctx.save();
      if (i === 1 && focus) {
        // Clip the fading wake to the same visible arc as the spacecraft.
        const end = theta > Math.PI + limit ? theta - 2 * Math.PI : theta;
        const start = Math.max(-limit, end - .32);
        const wake = ctx.createLinearGradient(a * Math.cos(start), b * Math.sin(start), x, y);
        wake.addColorStop(0, color + "00");
        wake.addColorStop(1, "#e4f8ff");
        ctx.beginPath();
        ctx.ellipse(0, 0, a, b, 0, start, end);
        ctx.strokeStyle = wake;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.translate(x, y);
      ctx.shadowColor = color;
      ctx.shadowBlur = 10 * unit;
      ctx.fillStyle = "#e9faff";
      if (i === 1 && focus) {
        ctx.rotate(-tilt - .38);
        ctx.fillRect(-4, -5, 8, 10);
        ctx.fillRect(-15, -1, 30, 2);
        for (const start of [-22, 7]) {
          ctx.fillStyle = "#9fd9ff";
          ctx.fillRect(start, -4, 15, 8);
          ctx.fillStyle = "#153e87";
          for (let panel = 0; panel < 3; panel++) ctx.fillRect(start + panel * 5 + 1, -3, 4, 6);
        }
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, focus ? 3.3 : 2.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color + "40";
        ctx.beginPath();
        ctx.arc(0, 0, focus ? 6.5 : 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  });
}

function setupPaths(dialog) {
  const canvas = byId("orbitalPaths");
  const toggle = byId("motionToggle");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let selected = 0;
  let elapsed = 0;
  let previous = 0;
  let frame = null;
  let visible = false;
  let paused = false;
  let reduced = false;

  function tick(now) {
    if (previous && now - previous < 1000 / 60 - 1) {
      frame = requestAnimationFrame(tick);
      return;
    }
    if (previous) elapsed += Math.min(now - previous, 80) / 1000;
    previous = now;
    drawPaths(canvas, elapsed, selected);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    toggle.classList.toggle("paused", paused);
    toggle.title = paused ? "Play orbits" : "Pause orbits";
    toggle.setAttribute("aria-label", toggle.title);
    if (!visible || document.hidden || dialog.open) return;
    drawPaths(canvas, elapsed, selected);
    if (!paused) frame = requestAnimationFrame(tick);
  }

  function applyMotion() {
    const preference = motion.matches || document.documentElement.classList.contains("reduce-motion");
    if (preference !== reduced) paused = reduced = preference;
    sync();
  }

  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    sync();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  new MutationObserver(applyMotion).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  motion.addEventListener("change", applyMotion);
  document.addEventListener("visibilitychange", sync);
  dialog.addEventListener("close", sync);
  toggle.addEventListener("click", () => {
    paused = !paused;
    sync();
  });
  applyMotion();
  return (index) => {
    selected = index;
    sync();
  };
}

function setupSpotlight() {
  const tag = byId("spacecraftTag");
  const dialog = byId("craftDetails");
  const focusPath = setupPaths(dialog);
  let craft = [];
  let index = 0;
  let date = "";

  function show(delta) {
    index = (index + delta + craft.length) % craft.length;
    const { object, name, title, summary } = craft[index];
    const height = Math.round(object.altitude).toLocaleString("en-US") + " km";
    byId("spacecraftName").textContent = name;
    byId("spacecraftAltitude").textContent = height;
    tag.title = "View " + title + " details";
    byId("craftHeading").textContent = title;
    byId("craftSummary").textContent = summary;
    const facts = [
      ["NORAD ID", object.norad], ["Mean altitude", height],
      ["Inclination", object.inclination.toFixed(2) + "\u00b0"],
      ["Orbital period", object.period ? object.period.toFixed(1) + " min" : "Unavailable"],
      ["Launch date", object.launchDate || "Unavailable"]
    ];
    byId("craftFacts").replaceChildren(...facts.map(([key, value]) => {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = key;
      description.textContent = value;
      row.append(term, description);
      return row;
    }));
    byId("craftSource").textContent = `CelesTrak SATCAT · ${date}. Paths and positions are illustrative. Mean altitude averages perigee and apogee.`;
    focusPath(index);
  }

  tag.addEventListener("click", () => {
    dialog.showModal();
    focusPath(index);
  });
  const controls = ["prevCraft", "nextCraft", "dialogPrev", "dialogNext"];
  controls.forEach((id, i) => byId(id).addEventListener("click", () => show(i % 2 ? 1 : -1)));
  return (objects, snapshot) => {
    date = snapshot?.toLocaleDateString(undefined, { dateStyle: "medium" }) || "date unavailable";
    craft = missions.flatMap(([id, name, title, summary]) => {
      const object = objects.find(item => item.norad === id);
      return object ? [{ object, name, title, summary }] : [];
    });
    controls.forEach(id => { byId(id).disabled = craft.length < 2; });
    tag.disabled = !craft.length;
    if (craft.length) show(0);
  };
}

export function setupHome() {
  const spotlight = setupSpotlight();
  const clock = byId("utcClock");
  let timer;
  function updateClock() {
    clearTimeout(timer);
    if (document.hidden) return;
    clock.textContent = new Date().toISOString().slice(11, 19) + " UTC";
    timer = setTimeout(updateClock, 1000 - Date.now() % 1000);
  }
  updateClock();
  document.addEventListener("visibilitychange", updateClock);

  const toggle = byId("allTools");
  const more = byId("moreTools");
  toggle.addEventListener("click", () => {
    more.hidden = !more.hidden;
    toggle.setAttribute("aria-expanded", String(!more.hidden));
    toggle.firstChild.textContent = more.hidden ? "All tools " : "Show less ";
  });

  return (objects, snapshot, openDashboard) => {
    spotlight(objects, snapshot);
    for (const button of document.querySelectorAll(".snapshot-stat")) {
      const view = button.dataset.view;
      const matches = objects.filter(o => view === "all" || (view === "active" ? o.activePayload : o.type === view));
      plotLaunchYears(button, matches, (snapshot || new Date()).getUTCFullYear());
      button.disabled = false;
      button.addEventListener("click", () => openDashboard(view));
    }
  };
}
