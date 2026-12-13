// Checks the KP engine embedded in index.html. Run: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

globalThis.Astronomy = createRequire(import.meta.url)('../vendor/astronomy.browser.min.js');

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('// KP Moon engine');
const end = html.indexOf('</script>', start);
assert.ok(start > 0 && end > start, 'engine script block not found in index.html');
new Function(html.slice(start, end))();
const K = globalThis.KP;

test('Moon longitude matches Meeus example 47.a (1992 Apr 12, 0h TD)', () => {
  assert.ok(Math.abs(K.moonTropical(2448724.5) - 133.162655) < 1e-5);
});

test('KP ayanamsa is about 23°45′ at J2000 and 24°08′ in Dec 2026', () => {
  assert.ok(Math.abs(K.ayanamsa(2451545.0, 'kp') - 23.7605) < 0.001);
  assert.ok(Math.abs(K.ayanamsa(2461387.5, 'kp') - 24.137) < 0.002);
});

test('KP sub table has 249 boundaries', () => {
  assert.equal(K.BOUNDS.length, 249);
});

test('Lords at known longitudes', () => {
  const a = K.kpOf(0.5);               // Ashwini, Ketu star, Ketu sub
  assert.deepEqual([a.signLord, a.starLord, a.subLord], ['Mars', 'Ketu', 'Ketu']);
  const b = K.kpOf(277.0 + 1e-6);      // 7°00′ Capricorn: Uttara Ashadha, Sun star, Ketu sub
  assert.deepEqual([b.signLord, b.starLord, b.subLord, b.nakName], ['Saturn', 'Sun', 'Ketu', 'Uttara Ashadha']);
});

test('Upcoming sub changes land on boundaries and are in order', () => {
  const t0 = Date.UTC(2026, 11, 13, 6);
  const list = K.upcoming(t0, 24, 'kp');
  assert.ok(list.length >= 6 && list.length <= 14);
  for (let i = 0; i < list.length; i++) {
    const lon = K.moonSidereal(list[i].time, 'kp').lon;
    assert.ok(Math.abs(((lon - list[i].lon + 540) % 360) - 180) < 0.0005, 'Moon not at boundary');
    if (i) assert.ok(list[i].time > list[i - 1].time);
  }
});

const sep = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const t0 = Date.UTC(2026, 11, 13, 6);

test('Planet library is loaded and all 12 bodies are returned', () => {
  assert.ok(K.hasPlanets());
  const ps = K.planets(t0, 'kp');
  assert.deepEqual(ps.map(p => p.name), K.PLANETS);
  for (const p of ps) assert.ok(Number.isFinite(p.lon) && p.lon >= 0 && p.lon < 360, p.name);
});

test('Library Moon agrees with the Meeus Moon within 0.01°', () => {
  for (const ms of [t0, Date.UTC(2000, 0, 1, 12), Date.UTC(2030, 5, 15)]) {
    const meeus = K.planetTropical('Moon', ms);
    const A = globalThis.Astronomy, d = new Date(ms);
    const fix = ((A.SunPosition(d).elon - A.Ecliptic(A.GeoVector(A.Body.Sun, d, true)).elon + 540) % 360) - 180;
    const lib = A.Ecliptic(A.GeoVector(A.Body.Moon, d, true)).elon + fix - K.nutLon(K.jdUT(ms) + 69 / 86400);
    assert.ok(sep(meeus, lib) < 0.01, `Moon differs by ${sep(meeus, lib)}° at ${new Date(ms).toISOString()}`);
  }
});

test('Sun matches a low-precision solar formula within 0.02°', () => {
  const jd = K.jdUT(t0), T = (jd - 2451545) / 36525, M = (357.52911 + 35999.05029 * T) * Math.PI / 180;
  const sun = 280.46646 + 36000.76983 * T + (1.914602 - 0.004817 * T) * Math.sin(M) + 0.019993 * Math.sin(2 * M)
    - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * Math.PI / 180); // apparent
  const lib = K.planetTropical('Sun', t0) + K.nutLon(jd);
  assert.ok(sep(sun, lib) < 0.02, `Sun differs by ${sep(sun, lib)}°`);
});

test('Inner planets stay within their greatest elongations; nodes are opposite and retrograde', () => {
  const ps = Object.fromEntries(K.planets(t0, 'kp').map(p => [p.name, p]));
  assert.ok(sep(ps.Mercury.lon, ps.Sun.lon) <= 28.5);
  assert.ok(sep(ps.Venus.lon, ps.Sun.lon) <= 47.5);
  assert.ok(Math.abs(sep(ps.Rahu.lon, ps.Ketu.lon) - 180) < 1e-9);
  assert.ok(Math.abs(ps.Rahu.speed + 0.053) < 0.002);
  assert.ok(ps.Sun.speed > 0.95 && ps.Sun.speed < 1.03);
});
