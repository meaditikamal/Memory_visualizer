import { postJson } from "./api.js";
import { drawComparison, renderStats } from "./visualization.js";

export function initComparison() {
  const state = { result: null };
  const els = {
    frames: document.querySelector("#compareFrames"),
    refs: document.querySelector("#compareRefs"),
    run: document.querySelector("#runComparison"),
    error: document.querySelector("#comparisonError"),
    stats: document.querySelector("#comparisonStats"),
    canvas: document.querySelector("#comparisonCanvas"),
    log: document.querySelector("#comparisonLog"),
  };

  els.run.addEventListener("click", async () => {
    els.error.textContent = "";
    try {
      state.result = await postJson("/api/compare", {
        frames: els.frames.value,
        referenceString: els.refs.value,
      });
      render(state, els);
    } catch (error) {
      els.error.textContent = error.message;
    }
  });

  drawComparison(els.canvas, null);
  renderStats(els.stats, defaultStats());
  els.log.textContent = "Ready to compare FIFO and LRU.";
  return { reset: () => reset(state, els), redraw: () => render(state, els) };
}

function render(state, els) {
  if (!state.result) return;
  const fifo = state.result.algorithms.FIFO.summary;
  const lru = state.result.algorithms.LRU.summary;
  drawComparison(els.canvas, state.result);
  renderStats(els.stats, [
    { label: "FIFO Faults", value: fifo.faults },
    { label: "FIFO Hit Ratio", value: `${Math.round(fifo.hitRatio * 100)}%` },
    { label: "LRU Faults", value: lru.faults },
    { label: "LRU Hit Ratio", value: `${Math.round(lru.hitRatio * 100)}%` },
    { label: "Winner", value: state.result.winner },
  ]);
  els.log.textContent = `FIFO: ${fifo.faults} faults, LRU: ${lru.faults} faults. Result: ${state.result.winner}.`;
}

function reset(state, els) {
  state.result = null;
  els.error.textContent = "";
  drawComparison(els.canvas, null);
  renderStats(els.stats, defaultStats());
  els.log.textContent = "Ready to compare FIFO and LRU.";
}

function defaultStats() {
  return [
    { label: "FIFO Faults", value: 0 },
    { label: "FIFO Hit Ratio", value: "0%" },
    { label: "LRU Faults", value: 0 },
    { label: "LRU Hit Ratio", value: "0%" },
    { label: "Winner", value: "None" },
  ];
}
