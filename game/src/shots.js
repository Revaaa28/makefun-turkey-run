// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the
// real rules forward from a fresh world for a fixed stretch, steered by a simple
// autopilot (jump the knives, bales and ovens, slide under the pots, hide in a
// haystack when the farmer is close), so the frame is what a real run looks like
// and the same seed always gives the same frame.
import { FIELD, STEP, TURKEY } from './config.js';
import {
  EVENT_OVER, KIND_BALE, KIND_FALLING, KIND_HAYSTACK, KIND_KNIFE,
  KIND_OVEN, KIND_POT,
} from './world.js';
import { SCREEN_OVER_CAUGHT, SCREEN_OVER_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 18;
const KITCHEN_SECONDS = 12;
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
 * Set `world` to the named scene (start, play, kitchen or end; any other name
 * is start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      const move = autopilot(world.state);
      world.step(STEP, move.jump, move.slide);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'kitchen') {
    // Run the escape forward until the kitchen, then play a stretch of it.
    for (let index = 0; index < 20000; index += 1) {
      const move = autopilot(world.state);
      if (world.step(STEP, move.jump, move.slide) & EVENT_OVER) break;
      if (world.state.metres >= 1050) break;
    }
    for (let index = 0; index < KITCHEN_SECONDS / STEP; index += 1) {
      const move = autopilot(world.state);
      if (world.step(STEP, move.jump, move.slide) & EVENT_OVER) break;
    }
    return { screen: world.state.escaped ? SCREEN_OVER_ESCAPED : SCREEN_PLAY, best: world.state.score };
  }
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
  for (let index = 0; index < PLAY_SECONDS / STEP; index += 1) {
    const move = autopilot(world.state);
    if (world.step(STEP, move.jump, move.slide) & EVENT_OVER) break;
  }
  return { screen: SCREEN_PLAY, best: world.state.score };
}
