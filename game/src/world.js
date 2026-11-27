// The game's rules and state, with no drawing and no browser in it: the running
// turkey, the farmer's pursuit, the farmyard, barn and kitchen, their hazards,
// corn and drumsticks to grab, haystacks to hide in, score, lives, distance and
// stages. step() advances one fixed step and returns what happened as bit flags,
// so the caller can react without the world knowing about screens or sound.
// Nothing here allocates after createWorld returns.
import {
  CORN, DRUMSTICK, ESCAPE_DISTANCE, FIELD, LIVES, PLAYER, POOL_SIZE,
  PURSUIT, PX_PER_METRE, SPEED, STAGES, STAGE_BONUS, TURKEY,
} from './config.js';
import { createFarmer } from './farmer.js';

export const KIND_KNIFE = 0;
export const KIND_POT = 1;
export const KIND_OVEN = 2;
export const KIND_BALE = 3;
export const KIND_FALLING = 4;
export const KIND_HAYSTACK = 5;
export const KIND_CORN = 6;
export const KIND_DRUMSTICK = 7;

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_BIG_PICKUP = 4;
export const EVENT_STAGE = 8;
export const EVENT_OVER = 16;
export const EVENT_HIDDEN = 32;
export const EVENT_SPOTTED = 64;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const farmer = createFarmer();
  const player = {
    x: TURKEY.x, y: FIELD.groundY - TURKEY.height,
    width: TURKEY.width, height: TURKEY.height,
    vy: 0, jumping: false, sliding: false, slideTimer: 0, invulnerable: 0,
  };
  const things = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    things.push({ active: false, kind: KIND_KNIFE, x: 0, y: 0, width: 0, height: 0, speed: 0, timer: 0, flame: 0, scored: false });
  }
  const state = {
    player, things, farmer: farmer.state,
    score: 0, lives: LIVES, distance: 0, metres: 0, pursuit: PURSUIT.start,
    stage: 0, elapsed: 0, speed: SPEED.start, hidden: false, hideTimer: 0,
    spawnTimer: 1.2, cornStreak: 0, escaped: false, caught: false,
  };
  /** The kind of the last obstacle spawned, for the fairness rule in spawnObstacle. */
  let lastSpawnedKind = null;

  function reset() {
    player.x = TURKEY.x;
    player.y = FIELD.groundY - TURKEY.height;
    player.vy = 0;
    player.jumping = false;
    player.sliding = false;
    player.slideTimer = 0;
    player.invulnerable = 0;
    for (const thing of things) thing.active = false;
    farmer.reset();
    state.score = 0;
    state.lives = LIVES;
    state.distance = 0;
    state.metres = 0;
    state.pursuit = PURSUIT.start;
    state.stage = 0;
    state.elapsed = 0;
    state.speed = SPEED.start;
    state.hidden = false;
    state.hideTimer = 0;
    state.spawnTimer = 1.2;
    state.cornStreak = 0;
    state.escaped = false;
    state.caught = false;
    lastSpawnedKind = null;
  }

  function freeThing() {
    for (let index = 0; index < things.length; index += 1) {
      if (!things[index].active) return things[index];
    }
    return null;
  }

  function stageIndex(metres) {
    for (let index = STAGES.length - 1; index >= 0; index -= 1) {
      if (metres >= STAGES[index].from) return index;
    }
    return 0;
  }

  function speedFor(metres) {
    const t = Math.min(1, metres / ESCAPE_DISTANCE);
    return SPEED.start + (SPEED.end - SPEED.start) * t;
  }

  function spawnCorn(x, y) {
    const thing = freeThing();
    if (thing === null) return;
    thing.active = true;
    thing.kind = KIND_CORN;
    thing.width = CORN.size;
    thing.height = CORN.size;
    thing.x = x;
    thing.y = y;
    thing.speed = 0;
  }

  function spawnDrumstick(x) {
    const thing = freeThing();
    if (thing === null) return;
    thing.active = true;
    thing.kind = KIND_DRUMSTICK;
    thing.width = DRUMSTICK.size;
    thing.height = DRUMSTICK.size;
    thing.x = x;
    thing.y = FIELD.groundY - 150;
    thing.speed = 0;
  }

  function spawnObstacle() {
    const thing = freeThing();
    if (thing === null) return;
    const stage = state.stage;
    const roll = random();
    const x = FIELD.width + 80;
    thing.active = true;
    thing.timer = 0;
    thing.flame = 0;
    thing.scored = false;
    // Fairness rule: a pot is never the next obstacle after a jumpable one.
    // A jump stays airborne for ~0.68 s, and a hanging pot fills the very
    // height the jump arcs through — jumping a knife into a pot behind it
    // would be a hit no input could avoid. Pots follow pots, corn-only
    // stretches and haystacks instead.
    const jumpableLast = lastSpawnedKind === KIND_KNIFE || lastSpawnedKind === KIND_BALE
      || lastSpawnedKind === KIND_OVEN || lastSpawnedKind === KIND_FALLING;
    const allowPot = !jumpableLast;
    if (stage === 2 && roll < 0.3) {
      // The oven: a low stove whose flame jet fires on a timer. Jump it while the flame is down.
      thing.kind = KIND_OVEN;
      thing.width = 96;
      thing.height = 60;
      thing.x = x;
      thing.y = FIELD.groundY - thing.height;
      thing.timer = 0.9 + random() * 0.7;
    } else if (stage >= 1 && allowPot && roll < 0.55) {
      // A hanging pot (barn) or rolling pin: slide under it. Its bottom sits
      // below a standing turkey's head but above a sliding one's, so sliding
      // is the only way past.
      thing.kind = KIND_POT;
      thing.width = 64;
      thing.height = 150;
      thing.x = x;
      thing.y = FIELD.groundY - 190;
    } else if (stage >= 1 && roll < 0.7) {
      // A carving knife dropped from above: telegraphed, then it sticks in the ground.
      thing.kind = KIND_FALLING;
      thing.width = 34;
      thing.height = 78;
      thing.x = x;
      thing.y = -thing.height;
      thing.speed = 620;
      thing.timer = 0.7;
    } else if (roll < 0.85) {
      // A carving knife stuck in the ground: jump it.
      thing.kind = KIND_KNIFE;
      thing.width = 66;
      thing.height = 40;
      thing.x = x;
      thing.y = FIELD.groundY - thing.height;
    } else {
      // A hay bale: jump it, or a haystack to hide in when the farmer is close.
      if (state.pursuit > 55 && random() < 0.5) {
        thing.kind = KIND_HAYSTACK;
        thing.width = 150;
        thing.height = 56;
        thing.x = x;
        thing.y = FIELD.groundY - thing.height;
      } else {
        thing.kind = KIND_BALE;
        thing.width = 72;
        thing.height = 64;
        thing.x = x;
        thing.y = FIELD.groundY - thing.height;
      }
    }
    lastSpawnedKind = thing.kind;
  }

  function spawnPattern() {
    spawnObstacle();
    // Corn trails reward the jump or the slide the obstacle just asked for.
    const roll = random();
    if (roll < 0.45) {
      const base = FIELD.width + 200;
      const high = random() < 0.5;
      for (let index = 0; index < 3; index += 1) {
        spawnCorn(base + index * 46, high ? FIELD.groundY - 170 : FIELD.groundY - 34);
      }
    } else if (roll < 0.52) {
      spawnDrumstick(FIELD.width + 260);
    }
  }

  /**
   * One fixed step. `jump` and `slide` are this step's inputs. Returns the
   * events of the step as bit flags. Once the run is over the world stands
   * still: a caught or escaped turkey runs no further.
   */
  function step(dt, jump, slide) {
    let events = 0;
    if (state.caught || state.escaped) return events;
    state.elapsed += dt;
    state.speed = speedFor(state.metres);
    const scroll = state.speed * dt;
    state.distance += scroll;
    state.metres = state.distance / PX_PER_METRE;

    const nextStage = stageIndex(state.metres);
    if (nextStage !== state.stage) {
      state.stage = nextStage;
      state.score += STAGE_BONUS;
      events |= EVENT_STAGE;
    }
    if (state.metres >= ESCAPE_DISTANCE) {
      state.escaped = true;
      return events | EVENT_OVER;
    }

    // The turkey's jump and slide.
    if (jump && !player.jumping) {
      player.jumping = true;
      player.vy = -TURKEY.jumpVelocity;
      player.sliding = false;
    }
    if (player.jumping) {
      player.vy += TURKEY.gravity * dt;
      player.y += player.vy * dt;
      if (player.y >= FIELD.groundY - player.height) {
        player.y = FIELD.groundY - player.height;
        player.jumping = false;
        player.vy = 0;
      }
    }
    if (slide && !player.jumping) {
      player.sliding = true;
      player.slideTimer = TURKEY.slideSeconds;
      player.height = TURKEY.slideHeight;
      player.y = FIELD.groundY - player.height;
    } else if (player.sliding) {
      player.slideTimer -= dt;
      if (player.slideTimer <= 0 && !slide) {
        player.sliding = false;
        player.height = TURKEY.height;
        player.y = FIELD.groundY - player.height;
      }
    }
    if (player.invulnerable > 0) player.invulnerable = Math.max(0, player.invulnerable - dt);

    // The farmer: clean running buys distance, a hit lets him close in.
    if (state.hidden) {
      state.pursuit = Math.max(0, state.pursuit - PURSUIT.hiddenPerSecond * dt);
    } else {
      state.pursuit = Math.min(PURSUIT.max, state.pursuit + PURSUIT.risePerSecond * dt);
    }
    if (farmer.step(dt, state.pursuit, state.hidden, state.speed) === 'spotted') events |= EVENT_SPOTTED;
    if (state.hideTimer > 0) {
      state.hideTimer -= dt;
      if (state.hideTimer <= 0) state.hidden = false;
    }

    // Spawning: keep a fair gap that shrinks as the run speeds up.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnPattern();
      state.spawnTimer = 1.1 + random() * 0.7 - Math.min(0.25, state.metres / 6000);
    }

    for (let index = 0; index < things.length; index += 1) {
      const thing = things[index];
      if (!thing.active) continue;
      thing.x -= scroll;
      if (thing.kind === KIND_FALLING) {
        if (thing.timer > 0) {
          thing.timer -= dt;
          // It keeps scrolling with the world while it is telegraphed: holding
          // still would let the obstacle behind it close the whole spawn gap
          // and land on the turkey's next jump.
        } else {
          thing.y += thing.speed * dt;
          if (thing.y >= FIELD.groundY - thing.height) {
            thing.y = FIELD.groundY - 40;
            thing.height = 40;
            thing.kind = KIND_KNIFE; // It sticks in the ground: jump it now.
          }
        }
      }
      if (thing.kind === KIND_OVEN) {
        // The flame jet cycles: telegraph, fire, rest.
        thing.timer -= dt;
        if (thing.timer <= 0) {
          thing.flame = thing.flame === 0 ? 1 : 0;
          thing.timer = thing.flame === 1 ? 0.55 : 1.1 + random() * 0.6;
        }
      }
      if (thing.x + thing.width < -40) {
        thing.active = false;
        continue;
      }
      if (thing.kind === KIND_CORN || thing.kind === KIND_DRUMSTICK) {
        if (overlaps(player, thing)) {
          thing.active = false;
          if (thing.kind === KIND_CORN) {
            state.score += CORN.points;
            state.cornStreak += 1;
            state.pursuit = Math.max(0, state.pursuit - PURSUIT.corn);
            events |= EVENT_PICKUP;
          } else {
            state.score += DRUMSTICK.points;
            state.pursuit = Math.max(0, state.pursuit - PURSUIT.drumstick);
            events |= EVENT_BIG_PICKUP;
          }
        }
        continue;
      }
      if (thing.kind === KIND_HAYSTACK) {
        if (player.sliding && overlaps(player, thing)) {
          if (!state.hidden) events |= EVENT_HIDDEN;
          state.hidden = true;
          state.hideTimer = 1.5;
        }
        continue;
      }
      // Hazards: the oven's flame is a second box above its body.
      let hit = overlaps(player, thing);
      if (!hit && thing.kind === KIND_OVEN && thing.flame === 1) {
        const flame = { x: thing.x + 8, y: FIELD.groundY - 115, width: thing.width - 16, height: 55 };
        hit = overlaps(player, flame);
      }
      if (hit && player.invulnerable === 0) {
        thing.active = false;
        state.lives -= 1;
        state.pursuit = Math.min(PURSUIT.max, state.pursuit + PURSUIT.hit);
        player.invulnerable = PLAYER.invulnerable;
        events |= EVENT_HIT;
        if (state.lives === 0 || state.pursuit >= PURSUIT.max) {
          state.caught = true;
          return events | EVENT_OVER;
        }
      }
    }
    if (state.pursuit >= PURSUIT.max) {
      state.caught = true;
      return events | EVENT_OVER;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
