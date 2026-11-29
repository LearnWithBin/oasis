import { DOCK, FISH, FISHING_SPOTS, WELL_SIZE, canRowTo, rowStep } from './well-water.js';
import { drawWellActivity, drawWellGround } from './well-art.js';
import './well.css';

export function mountWell(button, root) {
  const catches = [];
  button.onclick = () => openWell(root, button, catches);
}

function openWell(root, opener, catches) {
  root.innerHTML = `<div class="scrim well-scrim"><dialog class="well-dialog" aria-labelledby="well-title">
    <header class="well-header">
      <h2 id="well-title">The Giant Well</h2>
      <button type="button" class="well-back">Back to Oasis</button>
    </header>
    <div class="well-layout">
      <div class="well-map">
        <canvas width="${WELL_SIZE.width}" height="${WELL_SIZE.height}" tabindex="0" aria-label="Well map. In the rowboat, tap the water or use your arrow keys to row."></canvas>
        ${FISHING_SPOTS.map((spot, index) => `<button type="button" class="well-spot" data-spot="${index}"
          style="--spot-x:${spot.x / WELL_SIZE.width * 100}%;--spot-y:${spot.y / WELL_SIZE.height * 100}%"
          aria-pressed="false">${spot.label}</button>`).join('')}
      </div>
      <div class="well-controls">
        <div class="well-actions">
          <button type="button" class="well-board">Board rowboat</button>
          <button type="button" class="well-cast" disabled>Cast line</button>
        </div>
        <p class="well-status" role="status">Pick a bank to fish, or board the rowboat.</p>
        <p class="well-catch"></p>
      </div>
    </div>
  </dialog></div>`;

  const dialog = root.querySelector('dialog');
  const canvas = dialog.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const scenery = document.createElement('canvas');
  Object.assign(scenery, WELL_SIZE);
  drawWellGround(scenery.getContext('2d'));

  const boardButton = dialog.querySelector('.well-board');
  const castButton = dialog.querySelector('.well-cast');
  const status = dialog.querySelector('.well-status');
  const catchLabel = dialog.querySelector('.well-catch');
  const spotButtons = [...dialog.querySelectorAll('[data-spot]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let boat = DOCK;
  let goal = DOCK;
  let angle = 0;
  let afloat = false;
  let returning = false;
  let spot = null;
  let fishing = null;
  let biteTimer, frame, lastTime;

  function syncControls() {
    boardButton.textContent = afloat ? 'Return to dock' : 'Board rowboat';
    boardButton.disabled = returning;
    castButton.textContent = fishing?.ready ? 'Reel in' : 'Cast line';
    castButton.disabled = returning || boat !== goal || (!afloat && !spot) || Boolean(fishing && !fishing.ready);
    spotButtons.forEach((button, index) => {
      button.disabled = afloat;
      button.setAttribute('aria-pressed', String(FISHING_SPOTS[index] === spot));
    });
    catchLabel.textContent = `Fish caught this visit · ${catches.length}`;
  }

  function cancelCast() {
    clearTimeout(biteTimer);
    fishing = null;
  }

  function setCourse(target) {
    if (!afloat || returning || !canRowTo(target)) return;
    cancelCast();
    goal = target;
    status.textContent = 'Rowing across the well…';
    syncControls();
  }

  function render(time) {
    const elapsed = Math.min(50, time - (lastTime ?? time));
    lastTime = time;
    if (boat !== goal) {
      angle = Math.atan2(goal.y - boat.y, goal.x - boat.x);
      boat = rowStep(boat, goal, reducedMotion ? Infinity : elapsed * .26);
      if (boat === goal) {
        if (returning) {
          afloat = returning = false;
          angle = 0;
          status.textContent = 'Back at the dock. Pick a bank to fish, or board again.';
        } else {
          status.textContent = 'Cast here, or tap another part of the water to keep rowing.';
        }
        syncControls();
      }
    }
    ctx.drawImage(scenery, 0, 0);
    drawWellActivity(ctx, reducedMotion ? 0 : time, boat, angle, afloat, boat !== goal, fishing);
    frame = requestAnimationFrame(render);
  }

  boardButton.onclick = () => {
    cancelCast();
    if (afloat) {
      if (boat === DOCK) {
        afloat = false;
        status.textContent = 'Back at the dock. Pick a bank to fish, or board again.';
      } else {
        returning = true;
        goal = DOCK;
        status.textContent = 'Rowing back to the dock…';
      }
    } else {
      afloat = true;
      spot = null;
      status.textContent = 'Tap the water or use the arrow keys to row. You can fish from the boat.';
      canvas.focus({ preventScroll: true });
    }
    syncControls();
  };

  spotButtons.forEach((button, index) => {
    button.onclick = () => {
      cancelCast();
      spot = FISHING_SPOTS[index];
      status.textContent = `${spot.label} selected. Cast your line when you’re ready.`;
      syncControls();
    };
  });

  castButton.onclick = () => {
    if (fishing?.ready) {
      const fish = FISH[catches.length % FISH.length];
      catches.push(fish);
      fishing = null;
      status.textContent = `You caught a ${fish.toLowerCase()}!`;
    } else {
      fishing = { point: afloat ? { x: boat.x, y: boat.y - 32 } : spot.float, ready: false };
      status.textContent = 'Line cast. Wait for a bite…';
      biteTimer = setTimeout(() => {
        fishing.ready = true;
        status.textContent = 'You have a bite! Tap Reel in.';
        syncControls();
      }, 950);
    }
    syncControls();
  };

  canvas.onclick = event => {
    const rect = canvas.getBoundingClientRect();
    setCourse({
      x: (event.clientX - rect.left) * WELL_SIZE.width / rect.width,
      y: (event.clientY - rect.top) * WELL_SIZE.height / rect.height,
    });
  };

  const directions = { ArrowUp: [0, -46], ArrowDown: [0, 46], ArrowLeft: [-46, 0], ArrowRight: [46, 0] };
  canvas.onkeydown = event => {
    const direction = directions[event.key];
    if (!direction || !afloat) return;
    event.preventDefault();
    setCourse({ x: boat.x + direction[0], y: boat.y + direction[1] });
  };

  dialog.querySelector('.well-back').onclick = () => dialog.close();
  dialog.onclose = () => {
    cancelCast();
    cancelAnimationFrame(frame);
    root.replaceChildren();
    opener.focus();
  };
  dialog.showModal();
  syncControls();
  frame = requestAnimationFrame(render);
}
