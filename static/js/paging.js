import { postJson } from "./api.js";
import { drawPaging, renderStats } from "./visualization.js";

export function initPaging() {
  const state = {
    result: null,
    index: 0,
    timer: null,
  };

  const els = {
    frames: document.querySelector("#pagingFrames"),
    refs: document.querySelector("#pagingRefs"),
    algorithm: document.querySelector("#pagingAlgorithm"),
    run: document.querySelector("#runPaging"),
    next: document.querySelector("#nextPaging"),
    auto: document.querySelector("#autoPaging"),
    speed: document.querySelector("#pagingSpeed"),
    error: document.querySelector("#pagingError"),
    stats: document.querySelector("#pagingStats"),
    canvas: document.querySelector("#pagingCanvas"),
    log: document.querySelector("#pagingLog"),
  };

  els.run.addEventListener("click", async () => {
    stopAuto(state, els);
    clearError(els);
    try {
      state.result = await postJson("/api/paging/simulate", {
        frames: els.frames.value,
        referenceString: els.refs.value,
        algorithm: els.algorithm.value,
      });
      state.index = 0;
      enableControls(els, true);
      render(state, els);
    } catch (error) {
      showError(els, error.message);
    }
  });

  els.next.addEventListener("click", () => {
    if (!state.result) return;
    state.index = Math.min(state.index + 1, state.result.steps.length - 1);
    render(state, els);
    if (state.index === state.result.steps.length - 1) stopAuto(state, els);
  });

  els.auto.addEventListener("click", () => {
    if (!state.result) return;
    if (state.timer) {
      stopAuto(state, els);
      return;
    }
    els.auto.textContent = "Pause";
    state.timer = window.setInterval(() => {
      if (state.index >= state.result.steps.length - 1) {
        stopAuto(state, els);
        return;
      }
      state.index += 1;
      render(state, els);
    }, Number(els.speed.value));
  });

  drawPaging(els.canvas, { algorithm: "FIFO", steps: [] }, 0);
  renderStats(els.stats, defaultStats());
  els.log.textContent = "Ready for a paging simulation.";
  return { reset: () => resetPaging(state, els), redraw: () => render(state, els) };
}

function render(state, els) {
  if (!state.result) return;
  const step = state.result.steps[state.index];
  drawPaging(els.canvas, state.result, state.index);
  renderStats(els.stats, [
    { label: "Step", value: `${step.step}/${state.result.steps.length}` },
    { label: "Hits", value: step.hits },
    { label: "Faults", value: step.faults },
    { label: "Hit Ratio", value: `${Math.round(step.hitRatio * 100)}%` },
    { label: "Memory Usage", value: `${state.result.summary.memoryUsage}%` },
  ]);
  els.log.textContent = `${step.event.toUpperCase()} on page ${step.page}${
    step.replaced !== null ? `, replaced page ${step.replaced}` : ""
  }.`;
}

function resetPaging(state, els) {
  stopAuto(state, els);
  state.result = null;
  state.index = 0;
  enableControls(els, false);
  clearError(els);
  drawPaging(els.canvas, { algorithm: "FIFO", steps: [] }, 0);
  renderStats(els.stats, defaultStats());
  els.log.textContent = "Ready for a paging simulation.";
}

function enableControls(els, enabled) {
  els.next.disabled = !enabled;
  els.auto.disabled = !enabled;
}

function stopAuto(state, els) {
  if (state.timer) window.clearInterval(state.timer);
  state.timer = null;
  els.auto.textContent = "Auto Run";
}

function showError(els, message) {
  els.error.textContent = message;
}

function clearError(els) {
  els.error.textContent = "";
}

function defaultStats() {
  return [
    { label: "Step", value: "0/0" },
    { label: "Hits", value: 0 },
    { label: "Faults", value: 0 },
    { label: "Hit Ratio", value: "0%" },
    { label: "Memory Usage", value: "0%" },
  ];
}
