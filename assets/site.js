(() => {
  // All tags stay selectable. Only the leading tabs that fit remain visible.
  function fittedCount(widths, width, gap, moreWidth, outerGap) {
    const total = widths.reduce((sum, item) => sum + item, 0) + gap * Math.max(0, widths.length - 1);
    if (total <= width + 0.1) return widths.length;
    const available = Math.max(0, width - moreWidth - outerGap);
    let used = 0, count = 0;
    for (const item of widths) {
      const next = used + (count ? gap : 0) + item;
      if (count && next > available + 0.1) break;
      used = next;
      count++;
    }
    return count;
  }

  window.TailedCatFilters = { fittedCount, init(section) {
    if (!section) return () => {};
    const bar = section.querySelector(".filters");
    if (!bar) return () => {};
    const line = bar.querySelector(".filter-line");
    const more = bar.querySelector(".filter-more");
    const toggle = more.querySelector(".more-toggle");
    const menu = more.querySelector(".filter-dropdown");
    const tabs = Array.from(line.querySelectorAll("button[data-filter]"));
    const extra = Array.from(menu.querySelectorAll("button[data-filter]"));
    const entries = Array.from(section.querySelectorAll(".entry[data-tags]"));
    let active = "all", visibleCount = tabs.length, frame = 0, destroyed = false;
    const owner = section.ownerDocument;
    function close() {
      menu.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }
    function updatePressed() {
      [...tabs, ...extra].forEach(tab => tab.setAttribute("aria-pressed", String(tab.dataset.filter === active)));
      const hiddenActive = tabs.slice(visibleCount).find(tab => tab.dataset.filter === active);
      toggle.classList.toggle("has-active", Boolean(hiddenActive));
      toggle.setAttribute("aria-label", hiddenActive ? toggle.dataset.label + ": " + hiddenActive.textContent : toggle.dataset.label);
    }
    function filter(tag) {
      active = tag;
      entries.forEach(entry => {
        entry.hidden = tag !== "all" && !entry.dataset.tags.split(/\s+/).includes(tag);
      });
      updatePressed();
      schedule();
    }
    function layout() {
      if (destroyed || !bar.clientWidth) return;
      tabs.forEach(tab => tab.hidden = false);
      more.hidden = false;
      const widths = tabs.map(tab => tab.getBoundingClientRect().width);
      const gap = parseFloat(getComputedStyle(line).columnGap) || 0;
      const outerGap = parseFloat(getComputedStyle(bar).columnGap) || 0;
      visibleCount = fittedCount(widths, bar.clientWidth, gap, more.getBoundingClientRect().width, outerGap);
      tabs.forEach((tab, i) => tab.hidden = i >= visibleCount);
      extra.forEach((tab, i) => tab.hidden = i < visibleCount);
      more.hidden = visibleCount === tabs.length;
      if (more.hidden) close();
      updatePressed();
    }
    function schedule() {
      if (destroyed || frame) return;
      frame = requestAnimationFrame(() => { frame = 0; layout(); });
    }
    function click(event) {
      const trigger = event.target.closest(".more-toggle");
      if (trigger && bar.contains(trigger)) {
        const opening = menu.hidden;
        menu.hidden = !opening;
        toggle.setAttribute("aria-expanded", String(opening));
        if (opening) (extra.find(tab => !tab.hidden && tab.dataset.filter === active) || extra.find(tab => !tab.hidden))?.focus();
        return;
      }
      const tab = event.target.closest("button[data-filter]");
      if (tab && bar.contains(tab)) {
        const wasExtra = menu.contains(tab);
        filter(tab.dataset.filter);
        close();
        if (wasExtra && !more.hidden) toggle.focus();
        return;
      }
      const tag = event.target.closest("button[data-tag-link]");
      if (tag && section.contains(tag)) {
        filter(tag.dataset.tagLink);
        close();
        bar.scrollIntoView({block: "nearest", behavior: "smooth"});
      }
    }
    function outside(event) { if (!more.contains(event.target)) close(); }
    function key(event) {
      if (event.key === "Escape" && !menu.hidden) { close(); toggle.focus(); }
    }
    section.addEventListener("click", click);
    owner.addEventListener("pointerdown", outside);
    owner.addEventListener("keydown", key);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
    observer?.observe(bar);
    window.addEventListener("resize", schedule);
    owner.fonts?.ready.then(schedule);
    layout();
    return () => {
      destroyed = true;
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", schedule);
      section.removeEventListener("click", click);
      owner.removeEventListener("pointerdown", outside);
      owner.removeEventListener("keydown", key);
    };
  }};
  window.TailedCatFilters.init(document.getElementById("notes"));
})();
