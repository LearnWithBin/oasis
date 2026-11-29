export const WELL_SIZE = { width: 1320, height: 675 };
export const WATER = { x: 660, y: 302, rx: 530, ry: 203 };
const BOAT_MARGIN = 38;

export const WELL_DOCKS = [285, 475, 660, 845, 1035].map((x, index) => {
  const shore = WATER.y + WATER.ry * Math.sqrt(1 - ((x - WATER.x) / WATER.rx) ** 2);
  return {
    slot: index + 1,
    pier: { x, y: shore + 53 },
    boat: { x, y: WATER.y + (WATER.ry - BOAT_MARGIN) * Math.sqrt(1 - ((x - WATER.x) / (WATER.rx - BOAT_MARGIN)) ** 2) - 7 },
  };
});

export const WELL_ORIGIN = { x: 1860, y: 155 };
export const WELL_EXIT = { x: 1530, y: 755 };
export const WORLD_WIDTH = WELL_ORIGIN.x + WELL_SIZE.width;
export const wellToWorld = ({ x, y }) => ({ x: x + WELL_ORIGIN.x, y: y + WELL_ORIGIN.y });
export const worldToWell = ({ x, y }) => ({ x: x - WELL_ORIGIN.x, y: y - WELL_ORIGIN.y });
export const FISHING_SPOTS = [
  { label: 'West bank', x: 177, y: 352, float: { x: 243, y: 327 } },
  { label: 'North bank', x: 660, y: 117, float: { x: 660, y: 177 } },
  { label: 'East bank', x: 1143, y: 352, float: { x: 1077, y: 327 } },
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
