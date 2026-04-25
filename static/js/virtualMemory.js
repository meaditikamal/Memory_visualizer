import { postJson } from "./api.js";
import { drawVirtualMemory, renderStats } from "./visualization.js";

export function initVirtualMemory() {
  const state = { result: null, index: 0, timer: null };
  const els = {
    frames: document.querySelector("#virtualFrames"),
    refs: document.querySelector("#virtualRefs"),
    run: document.querySelector("#runVirtual"),
    next: document.querySelector("#nextVirtual"),
    auto: document.querySelector("#autoVirtual"),
    speed: document.querySelector("#virtualSpeed"),
    error: document.querySelector("#virtualError"),
    stats: document.querySelector("#virtualStats"),
    canvas: document.querySelector("#virtualCanvas"),
    log: document.querySelector("#virtualLog"),
  };

  els.run.addEventListener("click", async () => {
    stopAuto(state, els);
    els.error.textContent = "";
    try {
      state.result = await postJson("/api/virtual-memory/simulate", {
        frames: els.frames.value,
        referenceString: els.refs.value,
      });
      state.index = 0;
      setEnabled(els, true);
      render(state, els);
    } catch (error) {
      els.error.textContent = error.message;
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

  drawVirtualMemory(els.canvas, { steps: [] }, 0);
  renderStats(els.stats, defaultStats());
  els.log.textContent = "Ready for a demand paging simulation.";
  return { reset: () => reset(state, els), redraw: () => render(state, els) };
}

function render(state, els) {
  if (!state.result) return;
  const step = state.result.steps[state.index];
  drawVirtualMemory(els.canvas, state.result, state.index);
  renderStats(els.stats, [
    { label: "Step", value: `${step.step}/${state.result.steps.length}` },
    { label: "Hits", value: step.hits },
    { label: "Faults", value: step.faults },
    { label: "Transfers", value: step.transfers },
    { label: "Hit Ratio", value: `${Math.round(step.hitRatio * 100)}%` },
  ]);
  els.log.textContent = `${step.event.toUpperCase()} on page ${step.page}. Disk action: ${step.diskAction}.`;
}

function reset(state, els) {
  stopAuto(state, els);
  state.result = null;
  state.index = 0;
  setEnabled(els, false);
  els.error.textContent = "";
  drawVirtualMemory(els.canvas, { steps: [] }, 0);
  renderStats(els.stats, defaultStats());
  els.log.textContent = "Ready for a demand paging simulation.";
}

function setEnabled(els, enabled) {
  els.next.disabled = !enabled;
  els.auto.disabled = !enabled;
}

function stopAuto(state, els) {
  if (state.timer) window.clearInterval(state.timer);
  state.timer = null;
  els.auto.textContent = "Auto Run";
}

function defaultStats() {
  return [
    { label: "Step", value: "0/0" },
    { label: "Hits", value: 0 },
    { label: "Faults", value: 0 },
    { label: "Transfers", value: 0 },
    { label: "Hit Ratio", value: "0%" },
  ];
}
