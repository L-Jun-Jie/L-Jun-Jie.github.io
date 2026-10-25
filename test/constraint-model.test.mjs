import assert from "node:assert/strict";
import test from "node:test";
import { createInitialState, enumerateSolutions, evaluateAssignment, minimalConflict } from "../assets/js/constraint-model.mjs";

test("the unconstrained domain contains every integer pair from zero to five exactly once", () => {
  const solutions = enumerateSolutions([]);
  assert.equal(solutions.length, 36);
  assert.equal(new Set(solutions.map(({ x, y }) => `${x},${y}`)).size, 36);
  for (const point of [
    { x: 0, y: 0 },
    { x: 0, y: 5 },
    { x: 5, y: 0 },
    { x: 5, y: 5 },
  ]) {
    assert.ok(solutions.some(({ x, y }) => x === point.x && y === point.y));
  }
  assert.ok(solutions.every(({ x, y }) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x <= 5 && y >= 0 && y <= 5));
});

test("each combination has its independently counted number of solutions", () => {
  const ids = ["sum", "greater", "cap", "floor"];
  const counts = [36, 6, 15, 3, 24, 4, 6, 1, 18, 3, 3, 0, 12, 3, 0, 0];
  for (let mask = 0; mask < counts.length; mask += 1) {
    const activeRules = ids.filter((_, index) => mask & (1 << index));
    assert.equal(enumerateSolutions(activeRules).length, counts[mask], `Rules: ${activeRules.join(", ") || "none"}`);
  }
});

test("the starting puzzle can be narrowed to the actual unique assignment", () => {
  assert.deepEqual(enumerateSolutions(["sum", "greater"]), [
    { x: 3, y: 2 },
    { x: 4, y: 1 },
    { x: 5, y: 0 },
  ]);
  assert.deepEqual(enumerateSolutions(["sum", "greater", "cap"]), [{ x: 3, y: 2 }]);
  assert.deepEqual(enumerateSolutions(["sum", "greater", "floor"]), []);
});

test("selected assignments explain exactly which active rules they violate", () => {
  assert.deepEqual(evaluateAssignment({ x: 2, y: 3 }, ["sum", "greater", "cap"]), { satisfies: false, violated: ["greater"] });
  assert.deepEqual(evaluateAssignment({ x: 5, y: 0 }, ["sum", "greater", "cap", "floor"]), {
    satisfies: false,
    violated: ["cap", "floor"],
  });
  assert.deepEqual(evaluateAssignment({ x: 3, y: 2 }, ["sum", "greater", "cap"]), { satisfies: true, violated: [] });
  assert.deepEqual(evaluateAssignment({ x: 0, y: 0 }, []), { satisfies: true, violated: [] });
});

test("conflict explanations are unsatisfiable and become satisfiable when any member is removed", () => {
  assert.deepEqual(minimalConflict(["sum", "greater"]), []);
  assert.deepEqual(minimalConflict(["sum", "greater", "floor"]), ["sum", "greater", "floor"]);
  assert.deepEqual(minimalConflict(["greater", "cap", "floor"]), ["greater", "cap", "floor"]);
  const activeRules = ["sum", "greater", "cap", "floor"];
  const conflict = minimalConflict(activeRules);
  assert.equal(conflict.length, 3);
  assert.ok(conflict.every((id) => activeRules.includes(id)));
  assert.equal(enumerateSolutions(conflict).length, 0);
  for (const id of conflict) {
    assert.ok(enumerateSolutions(conflict.filter((other) => other !== id)).length > 0);
  }
});

test("a reset returns the starting puzzle independently of earlier edits and selections", () => {
  const changed = createInitialState();
  changed.activeRules.push("floor");
  changed.selected = { x: 0, y: 0 };
  const reset = createInitialState();
  assert.equal(reset.selected, null);
  assert.equal(enumerateSolutions(reset.activeRules).length, 3);
  assert.deepEqual(reset.activeRules, ["sum", "greater"]);
});

test("rule input is not mutated and duplicate conditions do not change the answer", () => {
  const rules = Object.freeze(["sum", "greater", "sum"]);
  assert.equal(enumerateSolutions(rules).length, 3);
  assert.deepEqual(minimalConflict(rules), []);
  const answers = enumerateSolutions(rules);
  answers[0].x = 99;
  assert.deepEqual(enumerateSolutions(["sum", "greater", "cap"]), [{ x: 3, y: 2 }]);
});

test("malformed rules and out-of-domain assignments are rejected instead of silently accepted", () => {
  for (const rules of [["unknown"], ["__proto__"], ["constructor"], "sum", null]) {
    assert.throws(() => enumerateSolutions(rules), /constraint/i);
  }
  for (const point of [null, {}, { x: -1, y: 0 }, { x: 6, y: 0 }, { x: 0, y: 6 }, { x: 0.5, y: 2 }, { x: "3", y: 2 }, { x: NaN, y: 2 }]) {
    assert.throws(() => evaluateAssignment(point, []), /assignment/i);
  }
});
