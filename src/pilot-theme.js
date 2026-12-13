// This classic script runs before the stylesheet, including inside replay frames.
(() => {
  const key = "qualityedge-appearance";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const frame = window !== parent;
  const valid = value => ["light", "dark", "system"].includes(value);
  let preference = "system";
  if (frame) preference = parent.pilotAppearance.preference;
  else {
    try {
      const saved = localStorage.getItem(key);
      if (valid(saved)) preference = saved;
    } catch { /* Private browsing can deny storage. Keep the in-memory choice. */ }
  }

  function apply(value) {
    preference = value;
    const root = document.documentElement;
    root.dataset.theme = value === "system" ? (system.matches ? "dark" : "light") : value;
    root.style.colorScheme = root.dataset.theme;
    const selector = document.getElementById("appearance");
    if (selector) selector.value = value;
  }

  function choose(value) {
    if (!valid(value)) return;
    if (frame) return parent.pilotAppearance.choose(value);
    try { localStorage.setItem(key, value); } catch { /* Keep using memory. */ }
    apply(value);
    for (const child of document.querySelectorAll("iframe")) child.contentWindow.pilotAppearance?.apply(value);
  }
  window.pilotAppearance = { choose, apply, get preference() { return preference; } };
  apply(preference);
  system.addEventListener("change", () => {
    if (preference === "system") apply(preference);
  });
  document.addEventListener("DOMContentLoaded", () => {
    apply(preference);
    document.getElementById("appearance").addEventListener("change", event => choose(event.target.value));
  });
})();
