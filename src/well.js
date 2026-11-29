import { DOCK, FISH, FISHING_SPOTS, OUT_ON_WATER, PIER, WELL_EXIT, canRowTo, rowStep, wellToWorld, worldToWell } from './well-water.js';

export function mountWell(root, { walk, placePlayer }) {
  root.innerHTML = `
    <button type="button" data-well-board>Board rowboat</button>
    ${FISHING_SPOTS.map((spot, index) => `<button type="button" data-well-bank="${index}">${spot.label}</button>`).join('')}
    <button type="button" data-well-cast>Cast line</button>
    <button type="button" data-well-leave>Leave well</button>
    <p role="status"></p>`;
  const board = root.querySelector('[data-well-board]');
  const cast = root.querySelector('[data-well-cast]');
  const banks = [...root.querySelectorAll('[data-well-bank]')];
  const status = root.querySelector('[role="status"]');
  let boat = DOCK;
  let goal = DOCK;
  let angle = 0;
  let afloat = false;
  let returning = false;
  let walking = false;
  let bank = null;
  let fishing = null;
  let active = false;
  let catches = 0;
  let biteTimer;

  function sync(message) {
    root.hidden = !active;
    board.textContent = afloat ? 'Return to dock' : 'Board rowboat';
    board.disabled = returning || walking;
    cast.textContent = fishing?.ready ? 'Reel in' : 'Cast line';
    cast.disabled = returning || walking || boat !== goal || (!afloat && !bank) || Boolean(fishing && !fishing.ready);
    for (const button of banks) button.disabled = afloat || walking;
    root.querySelector('[data-well-leave]').disabled = afloat || walking;
    status.textContent = catches ? `${message} · Fish caught this visit: ${catches}` : message;
  }
  function cancelCast() {
    clearTimeout(biteTimer);
    fishing = null;
  }
  function walkTo(point, message, arrived) {
    active = walking = true;
    cancelCast();
    sync(message);
    walk(point, () => {
      walking = false;
      arrived();
    });
  }
  function visit() {
    if (active) return;
    walkTo(wellToWorld(PIER), 'Walking to the Giant Well…', () => {
      sync('Board the rowboat or choose a bank to fish.');
    });
  }
  function chooseBank(spot) {
    walkTo(wellToWorld(spot), `Walking to the ${spot.label.toLowerCase()}…`, () => {
      bank = spot;
      sync('Cast your line when you’re ready.');
    });
  }
  board.onclick = () => {
    cancelCast();
    if (afloat) {
      returning = true;
      goal = DOCK;
      sync('Rowing back to the dock…');
      return;
    }
    bank = null;
    walkTo(wellToWorld(PIER), 'Walking to the rowboat…', () => {
      afloat = true;
      goal = OUT_ON_WATER;
      placePlayer(wellToWorld(boat));
      sync('Rowing out. Tap the water to steer.');
    });
  };
  banks.forEach((button, index) => {
    button.onclick = () => chooseBank(FISHING_SPOTS[index]);
  });
  root.querySelector('[data-well-leave]').onclick = () => {
    bank = null;
    walkTo(WELL_EXIT, 'Walking back to the Oasis…', () => {
      active = false;
      sync('');
    });
  };
  cast.onclick = () => {
    if (fishing?.ready) {
      const fish = FISH[catches++ % FISH.length];
      fishing = null;
      sync(`You caught a ${fish.toLowerCase()}!`);
      return;
    }
    fishing = { point: afloat ? { x: boat.x, y: boat.y - 36 } : bank.float, ready: false };
    sync('Line cast. Wait for a bite…');
    biteTimer = setTimeout(() => {
      fishing.ready = true;
      sync('You have a bite! Tap Reel in.');
    }, 950);
  };
  return {
    visit,
    get active() { return active; },
    leaveLand() {
      if (walking || afloat) return false;
      bank = null;
      active = false;
      cancelCast();
      sync('');
      return true;
    },
    get state() { return { boat, angle, afloat, moving: boat !== goal, fishing }; },
    tap(point) {
      if (!active || walking || returning) return active;
      const target = worldToWell(point);
      if (afloat) {
        if (canRowTo(target)) {
          cancelCast();
          goal = target;
          sync('Rowing across the well…');
        }
        return true;
      }
      const spot = FISHING_SPOTS.find(spot => Math.hypot(spot.x - target.x, spot.y - target.y) < 58);
      if (spot) chooseBank(spot);
      if (!spot && Math.hypot(PIER.x - target.x, PIER.y - target.y) < 66) board.click();
      return true;
    },
    update(dt) {
      if (!afloat || (boat === goal && !returning)) return;
      if (boat !== goal) {
        angle = Math.atan2(goal.y - boat.y, goal.x - boat.x);
        boat = rowStep(boat, goal, dt * 255);
        placePlayer(wellToWorld(boat));
      }
      if (boat !== goal) return;
      if (returning) {
        afloat = returning = false;
        angle = 0;
        placePlayer(wellToWorld(PIER));
        sync('Back at the dock. Choose a bank or board again.');
      } else {
        sync('Tap the water to row, or cast a line here.');
      }
    },
  };
}
