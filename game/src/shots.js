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
import { FIELD, STEP, TURKEY } from './config.js';
import {
  EVENT_HIT, EVENT_OVER, KIND_BALE, KIND_CORN, KIND_FALLING, KIND_HAYSTACK,
  KIND_KNIFE, KIND_OVEN, KIND_POT,
} from './world.js';
import { SCREEN_OVER_CAUGHT, SCREEN_OVER_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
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
 * The cover composition: the farmer in frame and close, the turkey airborne
 * over a ground hazard, corn on screen. Strict early, relaxed as the
 * farmyard runs out.
 */
function playComposition(state) {
  if (state.stage !== 0 || state.hidden || state.player.invulnerable !== 0) return false;
  if (!state.player.jumping || state.caught || state.escaped) return false;
  const strict = state.metres < 300;
  const mid = state.metres < 430;
  const air = (FIELD.groundY - TURKEY.height) - state.player.y;
  if (air < (strict ? 40 : 25) || air > 235) return false;
  if (state.farmer.x < (strict ? 25 : mid ? -10 : -45)) return false;
  if (state.pursuit < (strict ? 55 : mid ? 48 : 42)) return false;
  const centre = TURKEY.x + TURKEY.width / 2;
  let hazard = false;
  let corn = false;
  for (let index = 0; index < state.things.length; index += 1) {
    const thing = state.things[index];
    if (!thing.active) continue;
    if ((thing.kind === KIND_KNIFE || (!strict && thing.kind === KIND_BALE))
      && Math.abs(thing.x + thing.width / 2 - centre) < 125) hazard = true;
    if (thing.kind === KIND_CORN && thing.x > 0 && thing.x < FIELD.width) corn = true;
  }
  if (!hazard) return false;
  if (strict && !corn) return false;
  return true;
}

/** The farmyard chase: two honest hits, then the autopilot until the frame. */
function stagePlay(world) {
  const state = world.state;
  let hitsWanted = 2;
  for (let index = 0; index < 20000; index += 1) {
    const move = stagedMove(world, hitsWanted);
    const events = world.step(STEP, move.jump, move.slide);
    if (events & EVENT_HIT) hitsWanted -= 1;
    if (events & EVENT_OVER) break;
    if (hitsWanted <= 0 && playComposition(state)) break;
    if (state.metres > 490) break;
  }
  return { screen: SCREEN_PLAY, best: state.score };
}

/**
 * The kitchen composition: an oven in the room, the farmer coming in at the
 * left edge, the turkey dodging. Strict early, relaxed deeper in.
 */
function kitchenComposition(state) {
  if (state.stage !== 2 || state.hidden || state.player.invulnerable !== 0) return false;
  if (state.caught || state.escaped) return false;
  if (!thingInRange(state, KIND_OVEN, 30, 1080)) return false;
  const farmerIn = state.farmer.x >= -115;
  const dodging = state.player.jumping || state.player.sliding;
  if (state.metres < 1300) {
    return farmerIn && state.farmer.x <= 60 && dodging
      && thingInRange(state, KIND_POT, 0, FIELD.width);
  }
  if (state.metres < 1390) {
    return farmerIn && state.farmer.x <= 130 && dodging;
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
  for (let index = 0; index < 20000; index += 1) {
    if (state.caught || state.escaped) break;
    const move = autopilot(state);
    if (world.step(STEP, move.jump, move.slide) & EVENT_OVER) break;
    if (kitchenComposition(state)) break;
    if (state.metres > 1445) break;
  }
  return { screen: state.escaped ? SCREEN_OVER_ESCAPED : SCREEN_PLAY, best: state.score };
}

/**
 * Set `world` to the named scene (start, play, kitchen or end; any other name
 * is start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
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
  for (let index = 0; index < START_SECONDS / STEP; index += 1) {
    const move = autopilot(world.state);
    world.step(STEP, move.jump, move.slide);
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
