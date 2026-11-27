// The farmer: a small state machine that chases, searches and corners the turkey.
// He never teleports: his screen position is a picture of the pursuit meter, so
// the player reads how close he is at a glance. When the turkey hides in a
// haystack he stops, looks around, and the pursuit meter drains.
import { TURKEY } from './config.js';

export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_CLOSE = 'close';

export function createFarmer() {
  const state = { mode: FARMER_CHASE, x: -160, legPhase: 0, searchTimer: 0, wasClose: false };

  /** Where the farmer stands on screen for a pursuit value of 0 to 100. */
  function xForPursuit(pursuit) {
    // Off screen at 0, breathing down the turkey's neck at 100.
    return -160 + (pursuit / 100) * (TURKEY.x - 70 + 160);
  }

  return {
    state,
    /**
     * Advance the farmer one step. Returns 'spotted' the moment he gets close
     * enough to threaten, so the caller can warn the player once.
     */
    step(dt, pursuit, hidden, speed) {
      state.legPhase += dt * (speed / 28);
      if (hidden) {
        state.mode = FARMER_SEARCH;
        state.searchTimer += dt;
      } else if (pursuit >= 70) {
        state.mode = FARMER_CLOSE;
      } else {
        state.mode = FARMER_CHASE;
        state.searchTimer = 0;
      }
      const target = hidden ? Math.max(state.x, -60) : xForPursuit(pursuit);
      // He closes in fast but never jumps: ease toward where the meter puts him.
      state.x += (target - state.x) * Math.min(1, dt * (hidden ? 1.2 : 2.2));
      const spotted = state.mode === FARMER_CLOSE && !state.wasClose;
      state.wasClose = state.mode === FARMER_CLOSE;
      return spotted ? 'spotted' : null;
    },
    reset() {
      state.mode = FARMER_CHASE;
      state.x = -160;
      state.legPhase = 0;
      state.searchTimer = 0;
      state.wasClose = false;
    },
  };
}

/** The farmer's on-screen x for a pursuit value, for the renderer's backdrop. */
export function farmerXForPursuit(pursuit) {
  return -160 + (pursuit / 100) * (TURKEY.x - 70 + 160);
}
