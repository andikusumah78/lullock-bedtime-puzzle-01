// A small seeded random source, so a screenshot seed always paints the same night sky.
// Mulberry32: a short, well-known deterministic generator, written here from its definition.

export function createRandom(seed) {
  let state = seed >>> 0;
  return {
    /** The next pseudo-random number in [0, 1). */
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    },
    /** A number in [min, max). */
    range(min, max) {
      return min + this.next() * (max - min);
    },
    /** An integer in [min, max). */
    integer(min, max) {
      return min + Math.floor(this.next() * (max - min));
    },
  };
}

/** A shuffled copy of `items`, drawn from `random`, so a seed always scrambles the same way. */
export function shuffled(random, items) {
  const copy = items.slice();
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = random.integer(0, index + 1);
    const held = copy[index];
    copy[index] = copy[other];
    copy[other] = held;
  }
  return copy;
}
