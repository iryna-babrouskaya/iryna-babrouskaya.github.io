(() => {
  const cfg = window.FIELD_NOTES_ANALYTICS;
  if (!cfg?.enabled || !/^[a-z0-9][a-z0-9-]*$/i.test(cfg.siteCode) ||
      location.protocol !== "https:" || !cfg.productionHosts.includes(location.hostname) ||
      navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
  const script = document.createElement("script");
  script.setAttribute("data-goatcounter", `https://${cfg.siteCode}.goatcounter.com/count`);
  script.src = "https://gc.zgo.at/count.js";
  script.async = true;
  document.head.append(script);
})();
