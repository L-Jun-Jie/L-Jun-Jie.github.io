export const DOMAIN_MAX = 5;

export const CONSTRAINTS = Object.freeze([
  Object.freeze({ id: "sum", label: "x + y = 5" }),
  Object.freeze({ id: "greater", label: "x > y" }),
  Object.freeze({ id: "cap", label: "x ≤ 3" }),
  Object.freeze({ id: "floor", label: "y ≥ 3" }),
]);

const predicates = new Map([
  ["sum", ({ x, y }) => x + y === 5],
  ["greater", ({ x, y }) => x > y],
  ["cap", ({ x }) => x <= 3],
  ["floor", ({ y }) => y >= 3],
]);

function normalizeRules(activeRules) {
  if (!Array.isArray(activeRules) || activeRules.some((id) => !predicates.has(id))) {
    throw new TypeError("Constraints must be an array of known constraint IDs.");
  }
  return [...new Set(activeRules)];
}

function satisfies(point, activeRules) {
  return activeRules.every((id) => predicates.get(id)(point));
}

export function createInitialState() {
  return { activeRules: ["sum", "greater"], selected: null };
}

export function enumerateSolutions(activeRules) {
  const rules = normalizeRules(activeRules);
  const solutions = [];
  for (let x = 0; x <= DOMAIN_MAX; x += 1) {
    for (let y = 0; y <= DOMAIN_MAX; y += 1) {
      const point = { x, y };
      if (satisfies(point, rules)) solutions.push(point);
    }
  }
  return solutions;
}

export function evaluateAssignment(point, activeRules) {
  if (!point || ![point.x, point.y].every((value) => Number.isInteger(value) && value >= 0 && value <= DOMAIN_MAX)) {
    throw new RangeError("An assignment must contain integer x and y values from 0 to 5.");
  }
  const violated = normalizeRules(activeRules).filter((id) => !predicates.get(id)(point));
  return { satisfies: violated.length === 0, violated };
}

export function minimalConflict(activeRules) {
  const rules = normalizeRules(activeRules);
  if (enumerateSolutions(rules).length > 0) return [];

  // With four conditions, checking every subset is small and keeps the explanation exact.
  for (let size = 1; size <= rules.length; size += 1) {
    for (let mask = 1; mask < 1 << rules.length; mask += 1) {
      const subset = rules.filter((_, index) => mask & (1 << index));
      if (subset.length === size && enumerateSolutions(subset).length === 0) return subset;
    }
  }
  return [];
}
