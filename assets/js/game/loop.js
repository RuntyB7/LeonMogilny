// Fixed-timestep accumulator: rendering runs at the display's rate, the simulation at a constant
// step, so physics behaves the same on 60 Hz and 144 Hz screens.
const EPSILON = 1e-9; // absorbs float error so e.g. 0.05 s yields exactly 5 steps of 0.01 s

export function createFixedStep(step, maxFrame) {
  let accumulator = 0;
  let last = null;
  return {
    reset() { accumulator = 0; last = null; },
    /** Feed a requestAnimationFrame timestamp (ms); calls update(step) zero or more times. */
    advance(time, update) {
      accumulator += last === null ? 0 : Math.min(maxFrame, Math.max(0, (time - last) / 1000));
      last = time;
      let steps = 0;
      while (accumulator >= step - EPSILON) { update(step); accumulator = Math.max(0, accumulator - step); steps++; }
      return steps;
    },
  };
}
