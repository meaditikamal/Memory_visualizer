const COLORS = ["#2563eb", "#059669", "#ea580c", "#7c3aed", "#dc2626", "#0891b2", "#ca8a04", "#be185d"];

export function setupCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(700, Math.floor(rect.width * ratio));
  canvas.height = Math.max(360, Math.floor(rect.height * ratio));
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width: canvas.width / ratio, height: canvas.height / ratio };
}

export function colorFor(value) {
  if (value === null || value === undefined) return "#d8e1ea";
  return COLORS[Math.abs(Number(value)) % COLORS.length] || COLORS[0];
}

export function renderStats(container, stats) {
  container.innerHTML = stats
    .map((item) => `<div class="stat"><span>${item.label}</span><strong>${item.value}</strong></div>`)
    .join("");
}

export function drawPaging(canvas, result, stepIndex) {
  const { ctx, width, height } = setupCanvas(canvas);
  clear(ctx, width, height);
  drawCanvasShell(ctx, width, height);
  title(ctx, `${result.algorithm} Paging`, 26, 34);

  const step = result.steps[stepIndex];
  if (!step) {
    drawEmpty(ctx, "Run a paging simulation to visualize frame allocation.");
    return;
  }

  label(ctx, `Reference ${step.step}: page ${step.page}`, 26, 68);
  badge(ctx, step.event.toUpperCase(), 240, 49, step.event === "hit" ? "#16a34a" : "#dc2626");
  if (step.replaced !== null) badge(ctx, `OUT: ${step.replaced}`, 388, 49, "#d97706");

  const frameW = Math.min(120, (width - 80) / step.frames.length - 12);
  sectionLabel(ctx, "Main Memory Frames", 40, 104, "#2563eb");
  step.frames.forEach((page, index) => {
    const x = 40 + index * (frameW + 12);
    const active = page === step.page;
    drawBlock(ctx, x, 132, frameW, 112, page === null ? "Empty" : `Page ${page}`, colorFor(page), active);
    label(ctx, `Frame ${index}`, x + 12, 267);
  });

  sectionLabel(ctx, "Reference Timeline", 40, 318, "#0f766e");
  drawTimeline(ctx, result.steps, stepIndex, width, 342);
}

export function drawVirtualMemory(canvas, result, stepIndex) {
  const { ctx, width, height } = setupCanvas(canvas);
  clear(ctx, width, height);
  drawCanvasShell(ctx, width, height);
  title(ctx, "Demand Paging: Memory and Disk", 26, 34);

  const step = result.steps[stepIndex];
  if (!step) {
    drawEmpty(ctx, "Run a virtual memory simulation to visualize demand paging.");
    return;
  }

  label(ctx, `Reference ${step.step}: page ${step.page}`, 26, 68);
  badge(ctx, step.event.toUpperCase(), 240, 49, step.event === "hit" ? "#16a34a" : "#dc2626");
  if (step.replaced !== null) label(ctx, `Swapped out page ${step.replaced}`, 340, 68);

  sectionLabel(ctx, "RAM Frames", 40, 112, "#16a34a");
  step.frames.forEach((page, index) => {
    drawBlock(ctx, 40 + index * 92, 140, 78, 88, page === null ? "Empty" : `P${page}`, colorFor(page), page === step.page);
  });

  sectionLabel(ctx, "Backing Store / Disk", 40, 280, "#64748b");
  step.disk.forEach((page, index) => {
    drawBlock(ctx, 40 + (index % 8) * 92, 308 + Math.floor(index / 8) * 76, 78, 58, `P${page}`, "#64748b");
  });

  const arrowX = Math.min(width - 190, 620);
  drawArrow(ctx, arrowX, 174, arrowX, 308, step.diskAction === "none" ? "#94a3b8" : "#d97706");
  label(ctx, step.diskAction === "none" ? "No disk transfer" : step.diskAction.toUpperCase(), arrowX + 18, 244);
}

export function drawSegmentation(canvas, result, translation) {
  const { ctx, width, height } = setupCanvas(canvas);
  clear(ctx, width, height);
  drawCanvasShell(ctx, width, height);
  title(ctx, "Segment Allocation", 26, 34);

  if (!result || !result.segments) {
    drawEmpty(ctx, "Build a segmentation layout to visualize physical memory.");
    return;
  }

  const start = result.summary.addressStart;
  const span = result.summary.addressSpan || 1;
  const x = 72;
  const y = 80;
  const memoryW = Math.min(250, width * 0.32);
  const memoryH = 320;
  sectionLabel(ctx, "Physical Address Space", x, 68, "#7c3aed");
  strokeRound(ctx, x, y, memoryW, memoryH, "#94a3b8");

  result.segments.forEach((segment) => {
    const top = y + ((segment.base - start) / span) * memoryH;
    const height = Math.max(26, (segment.limit / span) * memoryH);
    const highlighted = translation && translation.valid && translation.segment === segment.name;
    drawBlock(ctx, x + 1, top, memoryW - 2, height, segment.name, segment.color, highlighted);
    label(ctx, `${segment.base} - ${segment.end}`, x + memoryW + 18, top + 22);
  });

  if (translation) {
    const color = translation.valid ? "#16a34a" : "#dc2626";
    badge(ctx, translation.valid ? "VALID" : "INVALID", Math.min(width - 250, 430), 92, color);
    label(ctx, translation.message, Math.min(width - 430, 430), 144, 390);
  }
}

export function drawComparison(canvas, result) {
  const { ctx, width, height } = setupCanvas(canvas);
  clear(ctx, width, height);
  drawCanvasShell(ctx, width, height);
  title(ctx, "FIFO vs LRU Fault Comparison", 26, 34);

  if (!result) {
    drawEmpty(ctx, "Run a comparison to see algorithm performance side by side.");
    return;
  }

  const fifoFaults = result.algorithms.FIFO.summary.faults;
  const lruFaults = result.algorithms.LRU.summary.faults;
  const maxFaults = Math.max(fifoFaults, lruFaults, 1);
  sectionLabel(ctx, "Page Fault Count", 60, 92, "#0f766e");
  drawBar(ctx, "FIFO", fifoFaults, maxFaults, 60, 130, width - 140, "#2563eb");
  drawBar(ctx, "LRU", lruFaults, maxFaults, 60, 240, width - 140, "#059669");
  badge(ctx, `Winner: ${result.winner}`, 60, 355, result.winner === "Tie" ? "#64748b" : "#0f766e");
}

function clear(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);
}

function drawCanvasShell(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(1, "#f1f7fb");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(37, 99, 235, 0.06)";
  ctx.lineWidth = 1;
  for (let x = 24; x < width; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 24; y < height; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function title(ctx, text, x, y) {
  ctx.fillStyle = "#172033";
  ctx.font = "800 20px Segoe UI, sans-serif";
  ctx.fillText(text, x, y);
}

function sectionLabel(ctx, text, x, y, color) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y - 20, Math.max(128, text.length * 8 + 24), 28, 8);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "800 12px Segoe UI, sans-serif";
  ctx.fillText(text.toUpperCase(), x + 12, y - 2);
}

function label(ctx, text, x, y, maxWidth = 680) {
  ctx.fillStyle = "#334155";
  ctx.font = "600 14px Segoe UI, sans-serif";
  ctx.fillText(text, x, y, maxWidth);
}

function drawEmpty(ctx, text) {
  ctx.fillStyle = "#64748b";
  ctx.font = "600 16px Segoe UI, sans-serif";
  ctx.fillText(text, 32, 92);
}

function drawBlock(ctx, x, y, w, h, text, color, active = false) {
  if (active) {
    ctx.save();
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 5;
    roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 12);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.18)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 1.5;
  roundRect(ctx, x + 1, y + 1, w - 2, h - 2, 7);
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = "700 15px Segoe UI, sans-serif";
  ctx.fillText(text, x + 12, y + h / 2 + 5, Math.max(20, w - 20));
}

function badge(ctx, text, x, y, color) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y, 138, 34, 8);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "700 13px Segoe UI, sans-serif";
  ctx.fillText(text, x + 13, y + 22, 112);
}

function strokeRound(ctx, x, y, w, h, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
}

function drawTimeline(ctx, steps, activeIndex, width, y) {
  const itemW = Math.max(22, Math.min(46, (width - 72) / steps.length - 4));
  steps.forEach((step, index) => {
    const x = 36 + index * (itemW + 4);
    ctx.fillStyle = index === activeIndex ? "#12202f" : step.event === "hit" ? "#bbf7d0" : "#fecaca";
    roundRect(ctx, x, y, itemW, 34, 6);
    ctx.fill();
    ctx.fillStyle = index === activeIndex ? "#fff" : "#172033";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.fillText(String(step.page), x + 8, y + 22, itemW - 12);
  });
}

function drawArrow(ctx, fromX, fromY, toX, toY, color) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(toX - 8, toY - 14);
  ctx.lineTo(toX + 8, toY - 14);
  ctx.closePath();
  ctx.fill();
}

function drawBar(ctx, labelText, value, max, x, y, maxWidth, color) {
  label(ctx, `${labelText}: ${value} faults`, x, y - 18);
  ctx.fillStyle = "#e2e8f0";
  roundRect(ctx, x, y, maxWidth, 54, 8);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.14)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 7;
  ctx.fillStyle = color;
  roundRect(ctx, x, y, Math.max(24, (value / max) * maxWidth), 54, 8);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#fff";
  ctx.font = "800 18px Segoe UI, sans-serif";
  ctx.fillText(String(value), x + 16, y + 34);
}

function roundRect(ctx, x, y, w, h, radius) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
