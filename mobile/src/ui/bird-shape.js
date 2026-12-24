// The J bird's drawing and how it moves. The app draws it in bird.tsx, and
// tools/splash-bird.js turns it into the picture Android shows while the app
// loads, so the bird is already flying when the app takes over.

/** Milliseconds for one wingbeat, and for one swing of the tail. */
const BEAT = 240;
const SWING = 720;
/** Size on the opening screen. Android hides anything over 96 from the middle. */
const SIZE = 174;
/** Puts the drawing in a 1024 square. */
const PLACE = { x: 91.05, y: 185.42, scale: 1.5387 };

/** Faintest first. Each is a quarter beat ahead of the next. */
const WINGS = [
  ['M-20 0C34.4 -50 120.4 -47.5 172 0C103.2 27.5 34.4 25 -20 0Z', '#1f4a36'],
  ['M-20 0C38 -56 133 -53.2 190 0C114 30.8 38 28 -20 0Z', '#478a69'],
  ['M-20 0C41 -60 143.5 -57 205 0C123 33 41 30 -20 0Z', '#8fe3b6'],
];
const JOINT = [392, 214];
/** Degrees a wing is turned, `beat` being 0 to 1. */
function wingTurn(beat, index) {
  'worklet';
  return 14 + 46 * Math.cos(2 * Math.PI * beat - ((2 - index) * Math.PI) / 2);
}

/** The long tail feathers, back to front. */
const TAIL = [
  [
    'M358.2 332.6C358.8 341.3 362.7 370.1 361.4 384.9C360.0 399.7 355.5 411.8 350.1 421.4C344.7 431.1 337.4 438.1 329.1 442.9C320.8 447.7 311.0 450.4 300.5 450.3C290.0 450.1 277.9 447.7 266.0 441.8C254.0 435.9 240.9 427.2 228.9 414.8C216.9 402.4 204.5 386.8 194.0 367.3C183.5 347.8 170.4 309.4 165.7 297.8A8.0 8.0 0 0 0 150.3 302.2C155.0 314.4 167.8 354.6 178.6 375.6C189.4 396.6 202.2 413.9 215.3 428.0C228.3 442.1 242.7 452.8 256.8 460.2C271.0 467.5 286.1 471.7 300.0 472.2C313.9 472.8 328.4 469.8 340.3 463.5C352.2 457.3 363.5 447.1 371.4 434.5C379.3 422.0 385.3 406.1 387.7 388.2C390.1 370.4 386.1 337.5 385.8 327.4Z',
    '#478a69',
  ],
  [
    'M352.2 332.9C352.1 342.1 354.8 372.8 351.8 388.3C348.8 403.8 342.2 415.9 334.3 426.0C326.3 436.0 315.9 443.5 304.3 448.5C292.6 453.5 278.6 456.4 264.4 456.0C250.1 455.6 233.9 452.7 218.6 446.3C203.3 439.9 186.9 430.5 172.3 417.5C157.7 404.4 143.0 388.2 131.1 368.0C119.1 347.9 105.6 308.5 100.6 296.6A13.0 13.0 0 0 0 75.4 303.4C80.7 316.5 94.4 359.5 107.2 382.2C120.1 404.9 136.1 423.9 152.6 439.4C169.1 454.9 188.0 466.8 206.4 475.0C224.8 483.3 244.6 488.0 263.1 489.0C281.6 489.9 300.8 487.3 317.3 480.8C333.8 474.2 350.1 463.6 362.1 449.6C374.0 435.7 384.0 417.5 389.0 397.1C393.9 376.7 391.3 338.8 391.8 327.1Z',
    '#8fe3b6',
  ],
  [
    'M312.2 326.9C309.9 333.7 305.2 355.5 298.3 367.7C291.4 380.0 281.8 391.1 270.8 400.3C259.9 409.6 246.6 417.6 232.7 423.3C218.9 429.1 203.3 433.2 188.0 434.8C172.7 436.5 156.3 436.1 141.0 433.1C125.6 430.2 109.9 425.1 95.8 417.1C81.7 409.1 67.9 398.8 56.3 385.1C44.7 371.5 31.1 343.6 26.1 335.3A13.0 13.0 0 0 0 1.9 344.7C7.4 354.4 21.9 386.8 35.1 403.1C48.3 419.4 64.5 432.5 81.1 442.6C97.7 452.7 116.4 459.6 134.7 463.8C153.0 467.9 172.5 469.0 191.0 467.7C209.5 466.3 228.4 462.2 245.5 455.7C262.6 449.2 279.5 440.1 293.8 428.7C308.1 417.4 321.5 403.4 331.1 387.5C340.8 371.5 348.3 342.2 351.8 333.1Z',
    '#f7b90f',
  ],
];
/** How far behind the last each feather swings, in parts of a swing. */
const LAG = [0.2, 0.1, 0];
/** Degrees each feather turns at its root, and how far its tip curls. */
const TURN = 10;
const CURL = 46;

/** Bill, body and cap. */
const BODY = [
  ['M250 100C180 96 104 78 24 36C88 104 160 140 240 146Z', '#e5432d'],
  ['M322 60C386 60 426 106 426 168C426 270 412 350 352 420C318 384 292 330 290 276C288 236 236 214 236 146C236 96 272 60 322 60Z', '#17a35d'],
  ['M236 134C244 88 276 58 322 58C378 58 418 94 424 146C436 156 452 160 472 158C462 180 446 190 426 190C380 196 350 172 326 152C300 130 268 126 236 134Z', '#f7b90f'],
];
const EYE = [
  [300, 164, 32, '#fff'],
  [292, 164, 21.5, '#10231a'],
  [284, 155, 7, '#fff'],
];

/** Every feather as points: a start, then three for each curve. */
function curves(d) {
  const points = [];
  for (const [, letter, rest] of d.matchAll(/([MCA])([^MCAZ]*)/g)) {
    const n = rest.trim().split(/\s+/).map(Number);
    if (letter === 'A') {
      // The round tip, a half circle, as two curves.
      const from = points[points.length - 1];
      const to = [n[5], n[6]];
      const [cx, cy] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
      const [ux, uy] = [from[0] - cx, from[1] - cy];
      const k = 0.5523;
      const at = (a, b) => [cx + a * ux + b * uy, cy + a * uy - b * ux];
      points.tip = [points.length, points.length + 5];
      points.push(at(1, k), at(k, 1), at(0, 1), at(-k, 1), at(-1, k), to);
    } else {
      for (let i = 0; i < n.length; i += 2) points.push([n[i], n[i + 1]]);
    }
  }
  return points;
}

/** A feather at rest, where it joins, and how each point moves as it curls. */
function feather(d) {
  const rest = curves(d);
  const [first, last] = rest.tip;
  const end = rest.length - 1;
  // 0 at the root, 1 at the tip, on the way out and on the way back.
  const along = (i) => (i < first ? i / (first - 1) : i > last ? (end - i) / (end - last) : 1);
  const out = (t) => rest[Math.round(t * (first - 1))];
  const back = (t) => rest[Math.round(end - t * (end - last))];
  const middle = (t) => [(out(t)[0] + back(t)[0]) / 2, (out(t)[1] + back(t)[1]) / 2];
  const curl = rest.map((_, i) => {
    const t = along(i);
    const [a, b] = [middle(Math.max(0, t - 0.15)), middle(Math.min(1, t + 0.15))];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const far = CURL * t * Math.sin(2.2 * t);
    return [((b[1] - a[1]) / length) * far, (-(b[0] - a[0]) / length) * far];
  });
  return { rest, curl, root: middle(0) };
}

/** The feather's outline. `curled` is -1 to 1 and `turn` is in degrees. */
function outline(shape, curled, turn) {
  'worklet';
  const { rest, curl, root } = shape;
  const cos = Math.cos((turn * Math.PI) / 180);
  const sin = Math.sin((turn * Math.PI) / 180);
  let d = '';
  for (let i = 0; i < rest.length; i++) {
    const x = rest[i][0] + curled * curl[i][0] - root[0];
    const y = rest[i][1] + curled * curl[i][1] - root[1];
    d += i === 0 ? 'M' : i % 3 === 1 ? 'C' : ' ';
    d += `${(root[0] + x * cos - y * sin).toFixed(1)} ${(root[1] + x * sin + y * cos).toFixed(1)}`;
  }
  return `${d}Z`;
}

/** How curled and turned a feather is, `swing` being 0 to 1. */
function tailCurl(swing, index) {
  'worklet';
  return Math.cos(2 * Math.PI * (swing - LAG[index]));
}
function tailTurn(swing, index) {
  'worklet';
  return TURN * Math.sin(2 * Math.PI * (swing - LAG[index]));
}

/** The whole bird rises and tips a little with each swing. */
function lift(swing) {
  'worklet';
  return 9 * Math.sin(2 * Math.PI * swing);
}
function tip(swing) {
  'worklet';
  return 2.5 * Math.cos(2 * Math.PI * swing);
}

module.exports = {
  BEAT, SWING, SIZE, PLACE, WINGS, JOINT, TAIL, LAG, BODY, EYE,
  FEATHERS: TAIL.map(([d]) => feather(d)),
  wingTurn, outline, tailCurl, tailTurn, lift, tip,
};
