// Every tuning number, colour and stage in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size. The turkey runs from the farmyard, through the
// barn, into the kitchen, and out to the forest gate 1500 metres away.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Pixels the world scrolls per metre of escape distance. */
export const PX_PER_METRE = 14;

/** Distance, in metres, of the forest gate: reach it and the turkey escapes. */
export const ESCAPE_DISTANCE = 1500;

/** The farmer's pursuit meter, 0 to 100: 100 means he has caught the turkey. */
export const PURSUIT = { start: 28, max: 100, risePerSecond: 0.55, hit: 16, corn: 1.5, drumstick: 12, hiddenPerSecond: 6 };

export const TURKEY = {
  x: 300,
  width: 64,
  height: 56,
  slideHeight: 30,
  jumpVelocity: 1250,
  gravity: 2900,
  slideSeconds: 0.55,
};

export const LIVES = 3;

/** World scroll speed in px/s, from the first metre to the kitchen sprint. */
export const SPEED = { start: 250, end: 430 };

/** Corn is worth points and buys a little distance from the farmer. */
export const CORN = { points: 10, size: 22 };
export const DRUMSTICK = { points: 50, size: 30 };

/** Seconds of grace after a hit, and the points for clearing a stage. */
export const PLAYER = { invulnerable: 1.4 };
export const STAGE_BONUS = 100;

/** The three legs of the escape, by distance in metres. */
export const STAGES = [
  { name: 'The Farmyard', from: 0, to: 500, sky: '#f7b267', skyTop: '#f4845f', ground: '#7a4a21', grass: '#c98f2e', accent: '#e76f51' },
  { name: 'The Barn', from: 500, to: 1000, sky: '#e07a5f', skyTop: '#b5533c', ground: '#5d3a1a', grass: '#a67c52', accent: '#f4a261' },
  { name: 'The Kitchen', from: 1000, to: 1500, sky: '#c96f4a', skyTop: '#8e3b2f', ground: '#4a3226', grass: '#8a6d4b', accent: '#e9c46a' },
];

/** How many obstacles and pickups can exist at once; the pools are allocated once, at boot. */
export const POOL_SIZE = 72;

export const PALETTE = {
  backdrop: '#2b1a12',
  text: '#fff3e0',
  muted: '#f7d9a8',
  panel: '#3a2417',
  panelEdge: '#e9c46a',
  turkeyBody: '#a86a3c',
  turkeyBelly: '#e8b07a',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#f4d35e'],
  head: '#e8e0d0',
  wattle: '#e5534b',
  beak: '#f2a541',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#33506e',
  farmerSkin: '#e8b98a',
  farmerHat: '#6b4423',
  knife: '#d7dce3',
  knifeEdge: '#aab2bd',
  handle: '#7a4a26',
  oven: '#3c3f45',
  ovenFire: '#ff7b2f',
  ovenFlame: '#ffc93c',
  pot: '#5b6068',
  pin: '#c9a06a',
  bale: '#d9a441',
  hay: '#e8c15a',
  corn: '#f2c94c',
  drumstick: '#e8a33c',
  heart: '#e5534b',
  heartEmpty: '#5b3a2a',
  leaf: ['#e76f51', '#f4a261', '#e9c46a', '#d2691e'],
};

/** System font stack only: nothing is fetched, so the game plays with no network. */
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
