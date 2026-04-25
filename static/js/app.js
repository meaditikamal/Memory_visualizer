import { postJson } from "./api.js";
import { initComparison } from "./comparison.js";
import { initPaging } from "./paging.js";
import { initSegmentation } from "./segmentation.js";
import { initVirtualMemory } from "./virtualMemory.js";

const controllers = {};

document.addEventListener("DOMContentLoaded", () => {
  controllers.paging = initPaging();
  controllers.segmentation = initSegmentation();
  controllers.virtual = initVirtualMemory();
  controllers.comparison = initComparison();

  document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => activateTab(button.dataset.tab));
  });

  document.querySelector("#globalReset").addEventListener("click", async () => {
    await postJson("/api/reset", {});
    Object.values(controllers).forEach((controller) => controller.reset());
  });

  window.addEventListener("resize", () => {
    const active = document.querySelector(".tab.active")?.dataset.tab;
    if (active && controllers[active]) controllers[active].redraw();
  });
});

function activateTab(tabId) {
  document.querySelectorAll(".tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabId);
  });
  document.querySelectorAll(".panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === tabId);
  });
  if (controllers[tabId]) {
    window.requestAnimationFrame(() => controllers[tabId].redraw());
  }
}
