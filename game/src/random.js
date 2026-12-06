// A tiny seeded random-number helper, so screenshot scenes and the gull's
// idle hops are the same every run for a given seed.
export function makeRandom(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer from min to max, inclusive, from the given generator. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

/** Pick one entry from a list, using the given generator. */
export function pickOne(random, list) {
  return list[Math.floor(random() * list.length)];
}
