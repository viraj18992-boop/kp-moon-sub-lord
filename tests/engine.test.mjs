// Checks the KP engine embedded in index.html. Run: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
