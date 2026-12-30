import assert from "node:assert/strict";

const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = async url => {
    const path = String(url);
    let data = [];
    if (path.includes("rtsw_wind")) data = [
      { time_tag: "2026-12-30T04:12:00", active: true, proton_speed: 590, proton_density: 4, proton_temperature: 310000 },
      { time_tag: "2026-12-30T04:13:00", active: false, proton_speed: 700, proton_density: 6 },
      { time_tag: "2026-12-30T04:14:00", active: true, proton_speed: null, proton_density: null }
    ];
    if (path.includes("planetary_k")) data = [{ time_tag: "2026-12-30T04:10:00", estimated_kp: 0 }];
    if (path.includes("f107")) data = [{ time_tag: "2026-12-29T22:00:00", flux: 111 }];
    if (path.includes("open-meteo")) {
      assert.equal(new URL(url).searchParams.get("timezone"), "GMT");
      data = { current: { time: "2026-12-30T04:15", temperature_2m: 12, precipitation: 0, cloud_cover: 20 } };
    }
    return new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } });
  };
  const engine = await import("../src/engines/weather-core.js?test=success");
  const space = await engine.getSpaceWeather();
  assert.equal(space.solarWind.speedKmS, 590);
  assert.equal(space.solarWind.observedAt, "2026-12-30T04:12:00Z");
  assert.equal(space.kp.value, 0);
  assert.equal(space.errors.length, 0);
  const ground = await engine.getGroundStationWeather({ station: "goldstone" });
  assert.equal(ground.observedAt, "2026-12-30T04:15:00.000Z");
  globalThis.fetch = async () => { throw new Error("Feed unavailable"); };
  const failedEngine = await import("../src/engines/weather-core.js?test=failure");
  const unavailable = await failedEngine.getSpaceWeather();
  assert.equal(unavailable.ok, false);
  assert.equal(unavailable.kp.value, null);
  assert.equal(unavailable.f107.flux, null);
  assert.equal(unavailable.drag.multiplier, null);
  assert.equal(unavailable.availability.alerts, false);
  assert.deepEqual(unavailable.altitudeImpacts, []);
  console.log("Weather feed parsing, null handling, UTC timestamps and outage checks passed.");
} finally {
  globalThis.fetch = originalFetch;
}
