export const WELL_SIZE = { width: 960, height: 600 };
export const WATER = { x: 480, y: 300, rx: 364, ry: 195 };
const BOAT_MARGIN = 38;
export const DOCK = { x: 480, y: 456 };
export const PIER = { x: 480, y: 539 };
export const WELL_ORIGIN = { x: 1536, y: 155 };
export const WELL_EXIT = { x: 1470, y: 745 };
export const WORLD_WIDTH = WELL_ORIGIN.x + WELL_SIZE.width;
export const OUT_ON_WATER = { x: 480, y: 350 };
export const wellToWorld = ({ x, y }) => ({ x: x + WELL_ORIGIN.x, y: y + WELL_ORIGIN.y });
export const worldToWell = ({ x, y }) => ({ x: x - WELL_ORIGIN.x, y: y - WELL_ORIGIN.y });
export const FISHING_SPOTS = [
  { label: 'West bank', x: 165, y: 347, float: { x: 236, y: 325 } },
  { label: 'North bank', x: 480, y: 123, float: { x: 480, y: 178 } },
  { label: 'East bank', x: 795, y: 347, float: { x: 724, y: 325 } },
];
export const FISH = ['Golden perch', 'Silver tilapia', 'Spotted catfish'];

export function canRowTo({ x, y }) {
  const dx = (x - WATER.x) / (WATER.rx - BOAT_MARGIN);
  const dy = (y - WATER.y) / (WATER.ry - BOAT_MARGIN);
  return dx ** 2 + dy ** 2 <= 1;
}

export function rowStep(position, goal, maxDistance) {
  const dx = goal.x - position.x;
  const dy = goal.y - position.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= maxDistance) return goal;
  return { x: position.x + dx * maxDistance / distance, y: position.y + dy * maxDistance / distance };
}
