import { postJson } from "./api.js";
import { drawSegmentation, renderStats } from "./visualization.js";

const DEFAULT_SEGMENTS = [
  { name: "Code", base: 1000, limit: 420, color: "#2563eb" },
  { name: "Heap", base: 1600, limit: 360, color: "#059669" },
  { name: "Stack", base: 2200, limit: 520, color: "#ea580c" },
];

export function initSegmentation() {
  const state = { result: null, translation: null };
  const els = {
    rows: document.querySelector("#segmentRows"),
    add: document.querySelector("#addSegment"),
    run: document.querySelector("#runSegmentation"),
    translate: document.querySelector("#translateAddress"),
    translateSegment: document.querySelector("#translateSegment"),
    translateOffset: document.querySelector("#translateOffset"),
    error: document.querySelector("#segmentationError"),
    stats: document.querySelector("#segmentationStats"),
    canvas: document.querySelector("#segmentationCanvas"),
    log: document.querySelector("#segmentationLog"),
  };

  DEFAULT_SEGMENTS.forEach((segment) => addRow(els.rows, segment));

  els.add.addEventListener("click", () =>
    addRow(els.rows, { name: "Data", base: 2800, limit: 300, color: "#7c3aed" })
  );

  els.run.addEventListener("click", async () => {
    els.error.textContent = "";
    state.translation = null;
    try {
      state.result = await postJson("/api/segmentation/simulate", { segments: readRows(els.rows) });
      populateSegments(els.translateSegment, state.result.segments);
      els.translate.disabled = false;
      render(state, els);
    } catch (error) {
      els.error.textContent = error.message;
    }
  });

  els.translate.addEventListener("click", async () => {
    if (!state.result) return;
    els.error.textContent = "";
    try {
      state.translation = await postJson("/api/segmentation/translate", {
        segment: els.translateSegment.value,
        offset: els.translateOffset.value,
        segments: state.result.segments,
      });
      render(state, els);
    } catch (error) {
      els.error.textContent = error.message;
    }
  });

  drawSegmentation(els.canvas, null, null);
  renderStats(els.stats, defaultStats());
  els.log.textContent = "Ready to build a segmentation layout.";
  return { reset: () => reset(state, els), redraw: () => render(state, els) };
}

function addRow(container, segment) {
  const row = document.createElement("div");
  row.className = "segment-row";
  row.innerHTML = `
    <input data-field="name" aria-label="Segment name" value="${segment.name}">
    <input data-field="base" aria-label="Base address" type="number" min="0" value="${segment.base}">
    <input data-field="limit" aria-label="Limit" type="number" min="1" value="${segment.limit}">
    <input data-field="color" aria-label="Color" type="color" value="${segment.color}">
  `;
  container.appendChild(row);
}

function readRows(container) {
  return [...container.querySelectorAll(".segment-row")].map((row) => ({
    name: row.querySelector('[data-field="name"]').value,
    base: row.querySelector('[data-field="base"]').value,
    limit: row.querySelector('[data-field="limit"]').value,
    color: row.querySelector('[data-field="color"]').value,
  }));
}

function populateSegments(select, segments) {
  select.innerHTML = segments.map((segment) => `<option value="${segment.name}">${segment.name}</option>`).join("");
}

function render(state, els) {
  if (!state.result) return;
  drawSegmentation(els.canvas, state.result, state.translation);
  renderStats(els.stats, [
    { label: "Segments", value: state.result.summary.segmentCount },
    { label: "Allocated", value: state.result.summary.totalAllocated },
    { label: "Address Span", value: state.result.summary.addressSpan },
    { label: "Usage", value: `${state.result.summary.usagePercent}%` },
    { label: "Translation", value: state.translation ? (state.translation.valid ? state.translation.physicalAddress : "Invalid") : "None" },
  ]);
  els.log.textContent = state.translation ? state.translation.message : "Segments allocated without overlap.";
}

function reset(state, els) {
  state.result = null;
  state.translation = null;
  els.rows.innerHTML = "";
  DEFAULT_SEGMENTS.forEach((segment) => addRow(els.rows, segment));
  els.translateSegment.innerHTML = "";
  els.translate.disabled = true;
  els.error.textContent = "";
  drawSegmentation(els.canvas, null, null);
  renderStats(els.stats, defaultStats());
  els.log.textContent = "Ready to build a segmentation layout.";
}

function defaultStats() {
  return [
    { label: "Segments", value: 0 },
    { label: "Allocated", value: 0 },
    { label: "Address Span", value: 0 },
    { label: "Usage", value: "0%" },
    { label: "Translation", value: "None" },
  ];
}
