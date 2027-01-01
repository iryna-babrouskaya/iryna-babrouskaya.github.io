(() => {
  const cfg = window.FIELD_NOTES_ANALYTICS;
  if (!cfg?.enabled || !/^[a-z0-9][a-z0-9-]*$/i.test(cfg.siteCode) ||
      location.protocol !== "https:" || !cfg.productionHosts.includes(location.hostname)) return;
  if (cfg.technicalPreview) {
    // Explicit, tab-scoped testing preference; not a visitor identifier.
    const mode = new URLSearchParams(location.search).get("analytics");
    const key = "cbd-analytics-preview";
    let skip = mode === "off";
    try {
      if (mode === "off") sessionStorage.setItem(key, "off");
      else if (mode === "on") sessionStorage.removeItem(key);
      else skip = sessionStorage.getItem(key) === "off";
    } catch {
      // The explicit off URL still works if browser storage is unavailable.
    }
    if (skip) return;
  }
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
  const script = document.createElement("script");
  script.setAttribute("data-goatcounter", `https://${cfg.siteCode}.goatcounter.com/count`);
  script.src = "https://gc.zgo.at/count.js";
  script.async = true;
  document.head.append(script);
})();
