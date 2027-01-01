// One outline is sampled by the snow, walkable boundary, sea collision,
// drifting ice and shoreline textures. Angles run from the inlet (+Z)
// through the frozen lake (+X). Keep a broad shelf under the four rides.
const capes = [
  [0, 232], [14, 232], [18, 249], [21, 233], [27, 170],
  [33, 191], [40, 219], [45, 200], [53, 141], [57, 160],
  [63, 226], [69, 239], [75, 227], [80, 215], [84, 195],
  [91, 140], [96, 163], [103, 230], [108, 215], [114, 185],
  [121, 150], [129, 205], [136, 231], [145, 250], [152, 241],
  [157, 218], [166, 147], [175, 196], [184, 221], [191, 178],
  [199, 150], [208, 221], [216, 233], [223, 213], [229, 198],
  [236, 136], [244, 178], [252, 228], [260, 211], [268, 151],
  [273, 172], [280, 227], [288, 249], [296, 227], [303, 187],
  [309, 152], [316, 194], [323, 217], [329, 192], [335, 177],
  [342, 236], [346, 232], [360, 232],
];

// Precompute a periodic lookup table. The same query is made hundreds
// of thousands of times while building the height and light maps.
const samples = 1440;
const radius = new Float32Array(samples + 1);
for (let i = 0, j = 0; i <= samples; i++) {
  const deg = (i * 360) / samples;
  while (capes[j + 1][0] < deg) j++;
  const [a, start] = capes[j], [b, end] = capes[j + 1];
  const t = (deg - a) / (b - a), u = deg * Math.PI / 180;
  const shelves = 3.5 * Math.sin(31 * u) + 2.8 * Math.sin(49 * u - 1.7)
    + 1.25 * Math.cos(87 * u + 2.2);
  radius[i] = start + (end - start) * t * t * (3 - 2 * t)
    + Math.min(1, Math.max(0, (Math.min(deg, 360 - deg) - 14) / 4)) * shelves;
}

export function winterRadius(angle) {
  const phase = angle / (2 * Math.PI) % 1;
  const f = (phase < 0 ? phase + 1 : phase) * samples;
  if (f >= samples) return radius[0];
  const i = Math.floor(f);
  return radius[i] + (radius[i + 1] - radius[i]) * (f - i);
}

export const beacon = { x: -38.7, z: 111.6, r: 6 };
export const telescope = { x: 39.2, z: 110.7, r: 7.4 };
export const atlas = { x: 0, z: 33.2 };

// Gable ends face the wharf. The front row fits in the strip between
// the railway and the road, with two separate fishers' cottages at sea.
const radians = Math.PI / 180;
const sakura = 0xff409c, ion = 0x4ae9ff, iris = 0xb28aff, mint = 0x50ffce;
// In the space between the market and the train, twelve small towers
// frame views down the avenues. Taller districts sit beyond the tracks.
// The distant silhouette on the other islands samples the same list.
export const skyline = [
  // bearing, radius, width, depth, height, neon, profile
  [20.7, 65, 14, 12, 54, sakura, 'blade'],
  [55, 65, 14, 12, 31, ion, 'garden'],
  [72, 65, 12, 12, 72, iris, 'needle'],
  [89, 65, 14, 12, 36, mint, 'terrace'],
  [129, 65, 15, 12, 48, sakura, 'garden'],
  [159, 65, 16, 12, 26, ion, 'terrace'],
  [201, 65, 15, 12, 64, iris, 'blade'],
  [231, 65, 15, 12, 42, mint, 'garden'],
  [271, 65, 14, 12, 54, sakura, 'needle'],
  [288, 65, 12, 12, 31, ion, 'terrace'],
  [305, 65, 14, 12, 28, iris, 'blade'],
  [339.3, 65, 14, 12, 35, ion, 'garden'],
  [54, 117, 14, 14, 55, sakura, 'garden'],
  [86, 132, 14, 14, 84, ion, 'blade'],
  [163, 117, 13, 14, 32, mint, 'terrace'],
  [197, 117, 13, 14, 47, sakura, 'needle'],
  [234, 117, 14, 14, 70, ion, 'garden'],
  [273, 132, 14, 14, 43, iris, 'terrace'],
  [306, 117, 14, 14, 61, sakura, 'blade'],
  [39, 178, 16, 16, 52, ion, 'needle'],
  [104, 178, 17, 16, 53, sakura, 'terrace'],
  [184, 178, 16, 16, 67, ion, 'needle'],
  [254, 178, 16, 16, 63, iris, 'blade'],
  [323, 178, 16, 16, 51, mint, 'garden'],
  [19, 193, 13, 16, 31, sakura, 'terrace'],
  [341, 193, 13, 16, 42, ion, 'blade'],
].map(([a, radius, width, depth, height, tint, profile]) => ({
  x: radius * Math.sin(a * radians), z: radius * Math.cos(a * radians),
  yaw: a * radians, width, depth, height, tint, profile,
}));

export const houses = [
  [-25, 7.9, 6.2, 0xa53735],
  [-19, 8.2, 4.1, 0x207171],
  [-13, 7.3, 5.4, 0xb9542f],
  [14, 6.6, 4.2, 0x22546c],
  [20, 8.1, 7.6, 0xb34328],
  [26.1, 7.4, 5.5, 0x236557],
].map(([a, width, eaves, paint]) => ({
  x: 90 * Math.sin(a * radians), z: 90 * Math.cos(a * radians),
  yaw: a * radians, width, eaves, paint,
})).concat([
  { x: -47.7, z: 143, yaw: 1.37, width: 8, eaves: 5.9, paint: 0x206468 },
  { x: 47.9, z: 146, yaw: -1.37, width: 7.3, eaves: 4, paint: 0xb64229 },
  { x: 50.1, z: 155, yaw: -1.37, width: 8.2, eaves: 5.7, paint: 0x235475 },
]);

// Place footprints before the forest is scattered, and bake warm pools
// into the island's existing light map. The cottages reuse its chimney smoke.
export function reserveHarbour(keep, lights, smoke, slots) {
  keep.push(beacon, telescope);
  for (const { x, z, width, depth, tint } of skyline) {
    keep.push({ x, z, r: 0.54 * Math.hypot(width, depth) });
    lights.add(x, z, 17, tint, 2.05);
  }
  lights.add(beacon.x, beacon.z, 15, sakura, 1.85);
  lights.add(telescope.x, telescope.z, 15, ion, 1.85);
  lights.add(atlas.x, atlas.z, 8.5, 0x68cfff, 1.1);
  lights.add(-10.48, 95.6, 9, ion, 1.82);
  lights.add(10.48, 95.6, 9, sakura, 1.82);
  for (const { x, z, width, eaves, yaw } of houses) {
    keep.push({ x, z, r: 6.8 });
    const s = Math.sin(yaw), c = Math.cos(yaw);
    lights.add(x + s * 3.65, z + c * 3.65, 8.2, 0xffab50, 1.1);
    smoke.push([
      x + c * width * 0.24 - s * 1.3,
      eaves + 4.65,
      z - s * width * 0.24 - c * 1.3,
    ]);
  }
  for (const { rad, accent } of slots) {
    for (const r of [32, 60, 93])
      lights.add(Math.sin(rad) * r, Math.cos(rad) * r, 10, accent, r === 32 ? 1.28 : 0.62);
  }
}
