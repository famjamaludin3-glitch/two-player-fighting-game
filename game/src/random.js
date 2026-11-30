// A small seeded generator, so a screenshot scene plays exactly the
// same way every time it runs. xorshift32: three shifts, no tables.
export function makeRandom(seed = 1) {
  let s = (seed >>> 0) || 1;
  const step = () => {
    s ^= (s << 13) >>> 0;
    s ^= s >>> 17;
    s ^= (s << 5) >>> 0;
    s >>>= 0;
    return s / 4294967296;
  };
  return {
    next: step,
    range(lo, hi) { return lo + step() * (hi - lo); },
    pick(list) { return list[Math.floor(step() * list.length)]; },
  };
}
