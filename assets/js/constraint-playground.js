import { CONSTRAINTS, DOMAIN_MAX, createInitialState, enumerateSolutions, evaluateAssignment, minimalConflict } from "./constraint-model.mjs";

const labels = new Map(CONSTRAINTS.map(({ id, label }) => [id, label]));

function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

function initializePlayground(root) {
  const controls = root.querySelector("[data-playground-controls]");
  const board = root.querySelector("[data-constraint-board]");
  const inputs = [...root.querySelectorAll("[data-constraint]")];
  const status = root.querySelector("[data-solver-status]");
  const explanation = root.querySelector("[data-solver-explanation]");
  const feedback = root.querySelector("[data-selection-feedback]");
  const findButton = root.querySelector("[data-find-solution]");
  const cells = new Map();
  let state = createInitialState();
  let solutions = [];

  function makeTick(text) {
    const tick = document.createElement("span");
    tick.className = "constraint-playground__tick";
    tick.textContent = text;
    tick.setAttribute("aria-hidden", "true");
    board.append(tick);
  }

  for (let y = DOMAIN_MAX; y >= 0; y -= 1) {
    makeTick(String(y));
    for (let x = 0; x <= DOMAIN_MAX; x += 1) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "constraint-playground__cell";
      cell.dataset.x = String(x);
      cell.dataset.y = String(y);
      cell.tabIndex = x === 0 && y === DOMAIN_MAX ? 0 : -1;
      cell.setAttribute("aria-label", `x = ${x}, y = ${y}`);
      cell.setAttribute("aria-pressed", "false");
      const symbol = document.createElement("span");
      symbol.setAttribute("aria-hidden", "true");
      cell.append(symbol);
      cells.set(`${x},${y}`, cell);
      board.append(cell);
    }
  }
  makeTick("");
  for (let x = 0; x <= DOMAIN_MAX; x += 1) makeTick(String(x));

  function setTabStop(cell, focus = false) {
    for (const item of cells.values()) item.tabIndex = item === cell ? 0 : -1;
    if (focus) cell.focus();
  }

  function render() {
    inputs.forEach((input) => {
      input.checked = state.activeRules.includes(input.dataset.constraint);
    });
    solutions = enumerateSolutions(state.activeRules);
    const count = solutions.length;
    setText(status, count === 0 ? "UNSAT · 0 solutions" : count === 1 ? "SAT · 1 unique solution" : `SAT · ${count} solutions`);
    root.dataset.solverState = count === 0 ? "unsat" : count === 1 ? "unique" : "multiple";

    if (count === 0) {
      const conflict = minimalConflict(state.activeRules).map((id) => labels.get(id));
      setText(explanation, `No assignment satisfies ${conflict.join(", ")} together. Uncheck a constraint to explore again.`);
    } else if (count === 1) {
      setText(explanation, "Exactly one assignment satisfies every constraint. Select the filled dot to check it.");
    } else {
      setText(explanation, "SAT means at least one assignment works. Add a constraint to narrow the possibilities to one.");
    }
    findButton.disabled = count === 0;

    for (const cell of cells.values()) {
      const point = { x: Number(cell.dataset.x), y: Number(cell.dataset.y) };
      const valid = evaluateAssignment(point, state.activeRules).satisfies;
      const selected = state.selected?.x === point.x && state.selected?.y === point.y;
      cell.dataset.satisfies = String(valid);
      cell.setAttribute("aria-pressed", String(selected));
      cell.setAttribute("aria-label", `x = ${point.x}, y = ${point.y}; ${valid ? "satisfies all constraints" : "does not satisfy all constraints"}`);
      setText(cell.firstElementChild, selected ? (valid ? "✓" : "×") : valid ? "●" : "·");
    }

    if (state.selected) {
      const { x, y } = state.selected;
      const result = evaluateAssignment(state.selected, state.activeRules);
      setText(
        feedback,
        result.satisfies
          ? `(${x}, ${y}) satisfies every checked constraint.${count === 1 ? " You found the unique solution!" : " Can you make it the only solution?"}`
          : `(${x}, ${y}) violates: ${result.violated.map((id) => labels.get(id)).join(", ")}.`
      );
    } else {
      setText(feedback, "Select a point to test an assignment.");
    }
  }

  function selectCell(cell, focus = false) {
    state.selected = { x: Number(cell.dataset.x), y: Number(cell.dataset.y) };
    setTabStop(cell, focus);
    render();
  }

  inputs.forEach((input) => {
    input.addEventListener("change", () => {
      state.activeRules = inputs.filter((item) => item.checked).map((item) => item.dataset.constraint);
      render();
    });
  });

  board.addEventListener("click", (event) => {
    const cell = event.target.closest("button[data-x][data-y]");
    if (cell) selectCell(cell);
  });

  board.addEventListener("keydown", (event) => {
    const cell = event.target.closest("button[data-x][data-y]");
    if (!cell || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let x = Number(cell.dataset.x);
    let y = Number(cell.dataset.y);
    if (event.key === "ArrowLeft") x -= 1;
    if (event.key === "ArrowRight") x += 1;
    if (event.key === "ArrowUp") y += 1;
    if (event.key === "ArrowDown") y -= 1;
    if (event.key === "Home") x = 0;
    if (event.key === "End") x = DOMAIN_MAX;
    x = Math.max(0, Math.min(DOMAIN_MAX, x));
    y = Math.max(0, Math.min(DOMAIN_MAX, y));
    setTabStop(cells.get(`${x},${y}`), true);
  });

  findButton.addEventListener("click", () => {
    const solution = solutions[0];
    if (solution) selectCell(cells.get(`${solution.x},${solution.y}`), true);
  });

  root.querySelector("[data-reset-playground]").addEventListener("click", () => {
    state = createInitialState();
    setTabStop(cells.get(`0,${DOMAIN_MAX}`));
    render();
  });

  // Reveal only after initialization succeeds; the static example also covers failed module loads.
  render();
  root.querySelector("[data-playground-fallback]").hidden = true;
  controls.hidden = false;
  root.dataset.playgroundReady = "true";
}

document.querySelectorAll("[data-constraint-playground]").forEach(initializePlayground);
