(() => {
  const state = { dates: [], currentDate: null, activeTab: "brief" };

  const el = {
    dateSelect: document.getElementById("dateSelect"),
    prevBtn: document.getElementById("prevBtn"),
    nextBtn: document.getElementById("nextBtn"),
    themeBtn: document.getElementById("themeBtn"),
    issueDate: document.getElementById("issueDate"),
    issueStats: document.getElementById("issueStats"),
    issueHeadline: document.getElementById("issueHeadline"),
    issueSummary: document.getElementById("issueSummary"),
    itemsList: document.getElementById("itemsList"),
    editorialBox: document.getElementById("editorialBox"),
    editorialList: document.getElementById("editorialList"),
    watchingBody: document.getElementById("watchingBody"),
    adoptedBody: document.getElementById("adoptedBody"),
    updatedAt: document.getElementById("updatedAt"),
    dateStepper: document.getElementById("dateStepper"),
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInline(str) {
    return escapeHtml(str)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function initTheme() {
    const saved = localStorage.getItem("rance-brief-theme");
    const theme = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(theme);
    el.themeBtn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("rance-brief-theme", next);
      applyTheme(next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    el.themeBtn.textContent = theme === "dark" ? "纸面" : "暗室";
  }

  function initTabs() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        state.activeTab = tab;
        document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
        document.querySelectorAll(".view").forEach((v) => v.classList.toggle("is-visible", v.id === `view-${tab}`));
        el.dateStepper.style.visibility = tab === "brief" ? "visible" : "hidden";
      });
    });
  }

  async function fetchJson(path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${path}`);
    return res.json();
  }

  function renderBrief(data) {
    el.issueDate.textContent = `ISSUE · ${data.date}`;
    el.issueStats.textContent = `精选 ${data.items.length} 条硬货 · 北京时间 08:30`;
    el.issueHeadline.textContent = data.headline || `AI 视听与工具增量早报（${data.date}）`;
    el.issueSummary.textContent = data.summary || "";

    el.itemsList.innerHTML = data.items
      .map((item, i) => {
        const isAdopt = item.verdictType === "adopt";
        const triggerBadge = item.watchlistTrigger
          ? `<span class="badge badge-trigger">风向复核</span>`
          : "";
        const verdictBadge = `<span class="badge ${isAdopt ? "badge-adopt" : "badge-watch"}">${escapeHtml(
          item.verdictLabel || (isAdopt ? "已纳入工具链" : "持续观察")
        )}</span>`;
        const links = (item.sources || [])
          .map((s) => `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label || s.url)}</a>`)
          .join("");

        return `
          <article class="card">
            <div class="card-head">
              <h3 class="card-title"><span class="card-index">0${i + 1}</span>${formatInline(item.title)}</h3>
              <div class="badges">${triggerBadge}${verdictBadge}</div>
            </div>
            <div class="card-rows">
              <div class="card-row">
                <div class="row-label">技术细节</div>
                <div class="row-content">${formatInline(item.details)}</div>
              </div>
              <div class="card-row">
                <div class="row-label">工程结合</div>
                <div class="row-content">${formatInline(item.workflow)}</div>
              </div>
              <div class="card-row">
                <div class="row-label">适用场景</div>
                <div class="row-content">${formatInline(item.scenario)}</div>
              </div>
              <div class="card-row">
                <div class="row-label">实操判断</div>
                <div class="row-content">${formatInline(item.verdictDetail)}</div>
              </div>
            </div>
            ${links ? `<div class="sources">${links}</div>` : ""}
          </article>
        `;
      })
      .join("");

    if (data.editorial && data.editorial.length) {
      el.editorialBox.hidden = false;
      el.editorialList.innerHTML = data.editorial
        .map((e) => `<li><strong>${formatInline(e.title)}</strong>：${formatInline(e.body)}</li>`)
        .join("");
    } else {
      el.editorialBox.hidden = true;
    }
  }

  function renderRadar(data) {
    el.adoptedBody.innerHTML = (data.adopted || [])
      .map(
        (a) => `
        <tr>
          <td>${formatInline(a.name)}</td>
          <td>${formatInline(a.domain)}</td>
          <td>${formatInline(a.note)}</td>
          <td class="mono">${escapeHtml(a.date)}</td>
        </tr>`
      )
      .join("");

    el.watchingBody.innerHTML = (data.watching || [])
      .map(
        (w) => `
        <tr>
          <td>${w.url ? `<a href="${escapeHtml(w.url)}" target="_blank" rel="noopener noreferrer">${formatInline(w.name)}</a>` : formatInline(w.name)}</td>
          <td>${formatInline(w.domain)}</td>
          <td>${formatInline(w.note)}</td>
          <td class="mono">${escapeHtml(w.nextCheck)}</td>
        </tr>`
      )
      .join("");
  }

  async function loadDate(dateStr, pushUrl = true) {
    state.currentDate = dateStr;
    el.dateSelect.value = dateStr;
    const idx = state.dates.indexOf(dateStr);
    el.prevBtn.disabled = idx <= 0;
    el.nextBtn.disabled = idx < 0 || idx >= state.dates.length - 1;
    if (pushUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("date", dateStr);
      window.history.replaceState({}, "", url);
    }
    const brief = await fetchJson(`data/${dateStr}.json`);
    renderBrief(brief);
  }

  async function boot() {
    initTheme();
    initTabs();
    try {
      const [manifest, radar] = await Promise.all([
        fetchJson("data/manifest.json"),
        fetchJson("data/radar.json"),
      ]);
      state.dates = (manifest.dates || []).slice().sort();
      el.updatedAt.textContent = manifest.updatedAt ? `UPDATED ${manifest.updatedAt}` : "";
      el.dateSelect.innerHTML = state.dates
        .slice()
        .reverse()
        .map((d) => `<option value="${d}">${d}</option>`)
        .join("");

      el.dateSelect.addEventListener("change", () => loadDate(el.dateSelect.value));
      el.prevBtn.addEventListener("click", () => {
        const idx = state.dates.indexOf(state.currentDate);
        if (idx > 0) loadDate(state.dates[idx - 1]);
      });
      el.nextBtn.addEventListener("click", () => {
        const idx = state.dates.indexOf(state.currentDate);
        if (idx < state.dates.length - 1) loadDate(state.dates[idx + 1]);
      });

      renderRadar(radar);

      const paramDate = new URLSearchParams(window.location.search).get("date");
      const initial = paramDate && state.dates.includes(paramDate) ? paramDate : manifest.latest || state.dates[state.dates.length - 1];
      if (initial) await loadDate(initial, false);
    } catch (err) {
      el.issueSummary.textContent = `加载数据失败：${err.message}`;
    }
  }

  boot();
})();
