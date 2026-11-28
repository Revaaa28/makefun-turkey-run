// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays
// the real rules forward from a fresh world, steered by a simple autopilot
// (jump the knives, bales and ovens, slide under the pots, hide in a
// haystack when the farmer is close), so the frame is what a real run looks
// like and the same seed always gives the same frame.
//
// The play and kitchen scenes are staged for the moment that tells the
// story: the farmer in frame and closing on the turkey. In the real rules
// the farmer only gains ground when the turkey is hit, so those scenes take
// two honest hits early (the turkey runs straight at two hazards), then let
// the autopilot fly while the staging watches for the composition — farmer
// visible, turkey mid-dodge — and freezes there. The conditions relax as
// the run goes on, so the scene always lands somewhere truthful.
//
// The title scene is staged the same way: the same two honest hits bring
// the farmer into frame behind the panel, and the freeze waits for the
// turkey to be on the ground, where the panel's open side shows it.
//
// The cover wants the turkey LOW, just clearing a carving knife. A jump's
// apex is 269 px up and sits over the hazard, so a low frame with the
// knife directly underneath does not exist: low means beside the knife,
// rising toward it or dropping just past it, and the composition asks for
// exactly that.
import { CORN, DRUMSTICK, FIELD, STEP, TURKEY } from './config.js';
import {
  EVENT_BIG_PICKUP, EVENT_HIT, EVENT_OVER, EVENT_PICKUP, KIND_BALE, KIND_CORN, KIND_FALLING, KIND_HAYSTACK,
  KIND_KNIFE, KIND_OVEN, KIND_POT,
} from './world.js';
import { SCREEN_OVER_CAUGHT, SCREEN_OVER_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const END_LIMIT_SECONDS = 240;

/** How far ahead, in px, the autopilot reacts to a hazard. */
const APEX_TIME = 0.431; // Seconds from takeoff to the jump's apex: jumpVelocity / gravity.

/** The next hazard ahead of the turkey, if any, and how far its front is. */
function nextHazard(state) {
  let found = null;
  let gap = Infinity;
  for (let index = 0; index < state.things.length; index += 1) {
    const thing = state.things[index];
    if (!thing.active) continue;
    if (thing.kind !== KIND_KNIFE && thing.kind !== KIND_POT && thing.kind !== KIND_OVEN
      && thing.kind !== KIND_BALE && thing.kind !== KIND_FALLING && thing.kind !== KIND_HAYSTACK) continue;
    const front = thing.x - (TURKEY.x + TURKEY.width);
    if (front < -20 || front >= gap) continue;
    gap = front;
    found = thing;
  }
  return found === null ? null : { thing: found, gap };
}

function autopilot(state) {
  // Jump so the middle of the jump — its apex — sits over the hazard: the
  // turkey's whole body must be clear of the hazard for the whole overlap,
  // so the trigger gap is the distance the world scrolls by the apex, less
  // the turkey's own width. Jumping earlier lands the turkey on the hazard.
  const jumpRange = Math.max(30, Math.min(140, state.speed * APEX_TIME - 65));
  // Slide so the turkey is still low when the pot passes: the slide covers
  // about speed * 0.32 px before its timer runs out.
  const slideRange = Math.max(50, state.speed * 0.32);
  const hazard = nextHazard(state);
  if (hazard === null) return { jump: false, slide: false };
  const { thing, gap } = hazard;
  if ((thing.kind === KIND_KNIFE || thing.kind === KIND_BALE || thing.kind === KIND_OVEN) && gap < jumpRange) {
    return { jump: true, slide: false };
  }
  if (thing.kind === KIND_FALLING) {
    // Jump just as it lands, so the turkey is over it when it sticks.
    if (thing.timer <= 0 && gap < jumpRange) return { jump: true, slide: false };
    if (thing.timer > 0 && thing.timer < 0.35 && gap < 120) return { jump: true, slide: false };
    return { jump: false, slide: false };
  }
  if (thing.kind === KIND_POT && gap < slideRange) return { jump: false, slide: true };
  if (thing.kind === KIND_HAYSTACK && state.pursuit > 45 && gap < slideRange) {
    return { jump: false, slide: true };
  }
  return { jump: false, slide: false };
}

/**
 * The move for a step in a staged scene. While `hitsWanted` is positive and
 * the turkey can be hit, it runs straight ahead and takes the hit — that is
 * how the farmer honestly gains ground. Otherwise the autopilot flies.
 */
function stagedMove(world, hitsWanted) {
  const state = world.state;
  if (hitsWanted > 0 && state.player.invulnerable === 0 && !state.hidden) {
    return { jump: false, slide: false };
  }
  return autopilot(state);
}

/** Is there an active thing of `kind` with its left edge inside [minX, maxX]? */
function thingInRange(state, kind, minX, maxX) {
  for (let index = 0; index < state.things.length; index += 1) {
    const thing = state.things[index];
    if (thing.active && thing.kind === kind && thing.x >= minX && thing.x <= maxX) return true;
  }
  return false;
}

/**
 * The cover composition: the farmer in frame and close, the turkey LOW
 * beside a carving knife — rising toward it or dropping just past it —
 * with a corn trail or a haystack in the frame. Strict early, relaxed as
 * the farmyard runs out (the last tier is the old cover's terms: any low
 * pass over the hazard).
 */
function playComposition(state) {
  if (state.stage !== 0 || state.hidden || state.player.invulnerable !== 0) return false;
  if (!state.player.jumping || state.caught || state.escaped) return false;
  const strict = state.metres < 300;
  const mid = state.metres < 430;
  const air = (FIELD.groundY - TURKEY.height) - state.player.y;
  if (air < (strict ? 42 : mid ? 38 : 35) || air > (strict ? 115 : mid ? 160 : 235)) return false;
  if (state.farmer.x < (strict ? 50 : mid ? 10 : -45)) return false;
  // The floor is 45 even relaxed: below it the farmer has no speech bubble,
  // and the cover must show him talking.
  if (state.pursuit < (strict ? 56 : mid ? 47 : 45)) return false;
  const centre = TURKEY.x + TURKEY.width / 2;
  const hazardMin = strict ? 65 : mid ? 50 : 0;
  const hazardMax = strict ? 125 : 140;
  let hazard = false;
  let corn = false;
  let haystack = false;
  for (let index = 0; index < state.things.length; index += 1) {
    const thing = state.things[index];
    if (!thing.active) continue;
    const offset = Math.abs(thing.x + thing.width / 2 - centre);
    if (thing.kind === KIND_KNIFE && offset >= hazardMin && offset <= hazardMax) hazard = true;
    if (!strict && thing.kind === KIND_BALE && offset < hazardMax) hazard = true;
    if (thing.kind === KIND_CORN && thing.x > 0 && thing.x < FIELD.width) corn = true;
    if (thing.kind === KIND_HAYSTACK && thing.x > -50 && thing.x < FIELD.width) haystack = true;
  }
  if (!hazard) return false;
  if (strict && !corn && !haystack) return false;
  return true;
}

/**
 * Pin the popup a fresh pickup earned onto the frozen state, so the still
 * frame keeps the burst: the points, over the turkey, at a young age.
 */
function pinPopup(state, pickup, stepIndex) {
  state.__stagedPopup = {
    x: state.player.x + state.player.width / 2 + 16,
    y: state.player.y - 18,
    label: `+${pickup.points}`,
    big: pickup.points >= 50,
    age: Math.min(0.3, (stepIndex - pickup.step) * STEP + 0.08),
  };
}

function notePickup(events, index) {
  if (events & EVENT_BIG_PICKUP) return { step: index, points: DRUMSTICK.points };
  if (events & EVENT_PICKUP) return { step: index, points: CORN.points };
  return null;
}

/** The farmyard chase: two honest hits, then the autopilot until the frame. */
function stagePlay(world) {
  const state = world.state;
  let hitsWanted = 2;
  let lastPickup = null;
  for (let index = 0; index < 20000; index += 1) {
    const move = stagedMove(world, hitsWanted);
    const events = world.step(STEP, move.jump, move.slide);
    if (events & EVENT_HIT) hitsWanted -= 1;
    const pickup = notePickup(events, index);
    if (pickup !== null) lastPickup = pickup;
    if (events & EVENT_OVER) break;
    if (hitsWanted <= 0 && playComposition(state)) {
      // The densest cover also carries the burst of a pickup taken inside
      // the last two-thirds of a second; deeper in, the frame alone will do.
      const fresh = lastPickup !== null && index - lastPickup.step <= 42;
      if (fresh || state.metres > 470) {
        if (fresh) pinPopup(state, lastPickup, index);
        break;
      }
    }
    if (state.metres > 490) break;
  }
  return { screen: SCREEN_PLAY, best: state.score };
}

/** Is an oven in frame on the edge of firing — flame down, timer nearly out? */
function telegraphingOven(state) {
  for (let index = 0; index < state.things.length; index += 1) {
    const thing = state.things[index];
    if (thing.active && thing.kind === KIND_OVEN && thing.flame === 0 && thing.timer < 0.6
      && thing.x > -20 && thing.x < FIELD.width - 60) return true;
  }
  return false;
}

/**
 * The kitchen composition: an oven in the room, the farmer coming in at the
 * left edge, the turkey dodging — and, while the run is young enough to
 * wait for it, an oven caught mid-telegraph, so its HOT! label is showing.
 * Strict early, relaxed deeper in.
 */
function kitchenComposition(state) {
  if (state.stage !== 2 || state.hidden || state.player.invulnerable !== 0) return false;
  if (state.caught || state.escaped) return false;
  if (!thingInRange(state, KIND_OVEN, 30, 1080)) return false;
  const farmerIn = state.farmer.x >= -115;
  const dodging = state.player.jumping || state.player.sliding;
  if (state.metres < 1300) {
    // Pursuit 30 is where the farmer finds his voice: the strict frame has
    // him in shot and talking, over a telegraphing oven.
    return farmerIn && state.farmer.x <= 60 && dodging
      && thingInRange(state, KIND_POT, 0, FIELD.width)
      && telegraphingOven(state)
      && state.pursuit >= 30;
  }
  if (state.metres < 1390) {
    return farmerIn && state.farmer.x <= 130 && dodging
      && (telegraphingOven(state) || state.metres > 1360);
  }
  return farmerIn && state.farmer.x <= 220;
}

/**
 * The kitchen in use: autopilot in, two honest hits so the farmer follows
 * the turkey indoors, then the autopilot again until the frame.
 */
function stageKitchen(world) {
  const state = world.state;
  for (let index = 0; index < 20000; index += 1) {
    const move = autopilot(state);
    if (world.step(STEP, move.jump, move.slide) & EVENT_OVER) break;
    if (state.metres >= 1010) break;
  }
  let hitsWanted = 2;
  for (let index = 0; index < 20000; index += 1) {
    if (state.caught || state.escaped) break;
    const move = stagedMove(world, hitsWanted);
    const events = world.step(STEP, move.jump, move.slide);
    if (events & EVENT_HIT) hitsWanted -= 1;
    if (events & EVENT_OVER) break;
    if (hitsWanted <= 0 && state.metres >= 1060) break;
    if (state.metres > 1330) break;
  }
  let lastPickup = null;
  for (let index = 0; index < 20000; index += 1) {
    if (state.caught || state.escaped) break;
    const move = autopilot(state);
    const events = world.step(STEP, move.jump, move.slide);
    const pickup = notePickup(events, index);
    if (pickup !== null) lastPickup = pickup;
    if (events & EVENT_OVER) break;
    if (kitchenComposition(state)) {
      // Prefer the frame that also carries a fresh pickup's burst.
      const fresh = lastPickup !== null && index - lastPickup.step <= 42;
      if (fresh || state.metres > 1400) {
        if (fresh) pinPopup(state, lastPickup, index);
        break;
      }
    }
    if (state.metres > 1445) break;
  }
  return { screen: state.escaped ? SCREEN_OVER_ESCAPED : SCREEN_PLAY, best: state.score };
}

/**
 * The title composition: the chase already joined behind the panel — the
 * farmer in frame and close, the turkey on the ground, where the panel's
 * open side shows both of them. Strict early, relaxed deeper in.
 */
function titleComposition(state) {
  if (state.stage !== 0 || state.hidden || state.player.invulnerable !== 0) return false;
  if (state.player.jumping || state.player.sliding || state.caught || state.escaped) return false;
  const strict = state.metres < 330;
  if (state.pursuit < (strict ? 56 : 46)) return false;
  if (state.farmer.x < (strict ? 40 : 5)) return false;
  return true;
}

/** The title scene: two honest hits, then the autopilot until the frame. */
function stageStart(world) {
  const state = world.state;
  let hitsWanted = 2;
  for (let index = 0; index < 20000; index += 1) {
    const move = stagedMove(world, hitsWanted);
    const events = world.step(STEP, move.jump, move.slide);
    if (events & EVENT_HIT) hitsWanted -= 1;
    if (events & EVENT_OVER) break;
    if (hitsWanted <= 0 && titleComposition(state)) break;
    if (state.metres > 490) break;
  }
  return { screen: SCREEN_TITLE, best: 0 };
}

/**
 * Set `world` to the named scene (start, play, kitchen or end; any other name
 * is start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  world.state.__stagedPopup = undefined;
  if (name === 'play') return stagePlay(world);
  if (name === 'kitchen') return stageKitchen(world);
  if (name === 'end') {
    // A good run all the way to the forest gate: the escaped end screen.
    for (let index = 0; index < END_LIMIT_SECONDS / STEP; index += 1) {
      const move = autopilot(world.state);
      if (world.step(STEP, move.jump, move.slide) & EVENT_OVER) break;
    }
    return {
      screen: world.state.escaped ? SCREEN_OVER_ESCAPED : SCREEN_OVER_CAUGHT,
      best: world.state.score,
    };
  }
  return stageStart(world);
}
