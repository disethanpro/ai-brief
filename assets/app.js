(() => {
  "use strict";

  /* 站点自己的内容（品牌、简介、作品）在 index.html 的 EDIT 2 / 2，这里只放界面文案。
     Site content lives in index.html, section EDIT 2 / 2. Only interface text is kept here. */
  const TEXT = {
    zh: {
      skip: "跳到正文",
      navLabel: "主导航",
      tabBrief: "每日早报",
      tabWorks: "代表作",
      tabRadar: "风向标",
      star: "Star on GitHub",
      starShort: "Star",
      langButton: "EN",
      langLabel: "Switch to English",
      toDark: "暗室",
      toLight: "纸面",
      themeLabel: "切换纸面与暗室主题",
      framesLabel: "选择画面",
      parts: "图例",
      partsTitle: "零件图例",
      latest: "本期头条",
      read: "读这一期",
      watch: "在 YouTube 看原片",
      issueOf: "本期早报",
      summary: "本期摘要",
      count: "{n} 条",
      prev: "上一期",
      next: "下一期",
      pick: "选择期号",
      details: "技术细节",
      workflow: "工程结合",
      scenario: "适用场景",
      verdict: "实操判断",
      adopt: "已纳入工具链",
      watching: "持续观察",
      trigger: "风向复核",
      sources: "来源",
      editorial: "编者按",
      worksTitle: "机械拆解作品",
      worksLead: "两部作品均用代码驱动光追渲染。可在 YouTube 观看 8K60 HDR10 原片。",
      radarTitle: "技术风向标",
      radarLead: "已经用上的工具，和还在等结果的方向。",
      adoptedTitle: "已验证可用",
      watchingTitle: "持续追踪",
      colTool: "工具",
      colDomain: "归类",
      colNote: "实测简评",
      colDate: "日期",
      colWatch: "观察要点",
      colNext: "复查日",
      updated: "数据更新于 {t}",
      fork: "查看 GitHub 仓库",
      loading: "正在载入",
      loadError: "这一期没有载入成功（{e}）。",
      radarError: "风向标没有载入成功（{e}）。",
      manifestError: "期号索引没有载入成功（{e}）。",
      endStar: "喜欢这份早报？在 GitHub 上收藏它。",
      retry: "重试",
      empty: "还没有发布任何一期。",
    },
    en: {
      skip: "Skip to content",
      navLabel: "Main",
      tabBrief: "Daily brief",
      tabWorks: "Works",
      tabRadar: "Radar",
      star: "Star on GitHub",
      starShort: "Star",
      langButton: "中文",
      langLabel: "切换到中文",
      toDark: "Dark",
      toLight: "Light",
      themeLabel: "Switch between light and dark theme",
      framesLabel: "Choose a frame",
      parts: "Parts",
      partsTitle: "Parts index",
      latest: "In this issue",
      read: "Read the issue",
      watch: "Watch on YouTube",
      issueOf: "This issue",
      summary: "Issue summary",
      count: "Items: {n}",
      prev: "Previous issue",
      next: "Next issue",
      pick: "Choose an issue",
      details: "Details",
      workflow: "In practice",
      scenario: "Good for",
      verdict: "Verdict",
      adopt: "Adopted",
      watching: "Watching",
      trigger: "Re-checked",
      sources: "Sources",
      editorial: "Editor's notes",
      worksTitle: "Mechanical teardowns",
      worksLead: "Rendered through a 16-bit linear ray tracing pipeline. The originals are on YouTube in 4320p60 HDR10.",
      radarTitle: "Tech radar",
      radarLead: "Tools already in use, and the ones still being tested.",
      adoptedTitle: "Adopted",
      watchingTitle: "Watching",
      colTool: "Tool",
      colDomain: "Area",
      colNote: "Test notes",
      colDate: "Date",
      colWatch: "What to look for",
      colNext: "Next check",
      updated: "Data updated {t}",
      fork: "View on GitHub",
      loading: "Loading",
      loadError: "This issue did not load ({e}).",
      radarError: "The radar did not load ({e}).",
      manifestError: "The issue index did not load ({e}).",
      endStar: "If this brief is useful to you, a star helps you find it again.",
      retry: "Try again",
      empty: "No issues published yet.",
    },
  };

  const SITE = window.SITE || {};
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const works = SITE.works || [];
  const frames = works.flatMap((work) => (work.frames || []).map((frame) => ({ ...frame, work })));
  const state = { lang: root.dataset.lang === "en" ? "en" : "zh", tab: "brief", frame: 0, dates: [], date: null, manifest: null, brief: null, radar: null };
  let loadToken = 0;

  /* ---------- 小工具 ---------- */
  const t = (key, vars = {}) => TEXT[state.lang][key].replace(/\{(\w+)\}/g, (_, k) => vars[k]);
  const pick = (v) => (v && typeof v === "object" ? v[state.lang] ?? v.zh ?? v.en ?? "" : v || "");
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const inline = (v) => esc(v).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  const href = (url) => (/^https?:\/\//i.test(url || "") ? esc(url) : "#");
  const link = (url, html, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${href(url)}" target="_blank" rel="noopener noreferrer">${html}</a>`;
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch (e) { /* 隐私模式下忽略 */ } };
  const specRows = (specs) => `<dl class="specs">${specs.map((s) => `<div><dt>${esc(pick(s.k))}</dt><dd>${esc(pick(s.v))}</dd></div>`).join("")}</dl>`;

  async function fetchJson(path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  function showError(box, message, retry) {
    box.innerHTML = `<p class="status">${esc(message)}<button type="button">${esc(t("retry"))}</button></p>`;
    box.querySelector("button").addEventListener("click", retry);
  }

  /* ---------- 首屏大图 ---------- */
  const folded = matchMedia("(max-width: 1000px)");
  const motion = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  let summaryExpanded = false, lockedPart = null;

  function updateSummary() {
    const hasText = Boolean(state.brief?.summary);
    $("summaryToggle").hidden = !folded.matches || !hasText;
    $("summaryToggle").setAttribute("aria-expanded", String(summaryExpanded));
    $("issueSummary").hidden = !hasText || (folded.matches && !summaryExpanded);
  }
  function updateBrand() {
    const copy = pick(innerWidth < 371 ? SITE.miniBrand || SITE.brand : SITE.brand);
    if ($("brand").textContent !== copy) $("brand").textContent = copy;
  }
  function foldLegend(open) {
    $("front").dataset.open = String(open);
    $("legendToggle").setAttribute("aria-expanded", String(open));
    if (!open) { lockedPart = null; light(null); }
  }
  function renderStage() {
    $("front").hidden = !frames.length;
    if (!frames.length) return;
    $("stage").innerHTML = frames.map((f,i) => {
      const shift = Math.min(Math.max((f.focusX ?? 960) / 1920 - 1 / 3.5, 0), 1 - 1 / 1.75);
      const parts = f.parts || [];
      return `<div class="plate" data-tone="${f.tone === "light" ? "light" : "dark"}" style="--shift:${(-shift * 100).toFixed(2)}%">
        <img src="${esc(f.image)}" alt="${esc(pick(f.alt))}" width="1920" height="1080" draggable="false" ${i === state.frame ? 'fetchpriority="high"' : ""} />
        <svg viewBox="0 0 1920 1080" aria-hidden="true">${parts.map((p,n) => `<g class="lead" data-part="${n}"><line x1="${+p.at[0]}" y1="${+p.at[1]}" x2="${+p.tag[0]}" y2="${+p.tag[1]}"/><circle cx="${+p.at[0]}" cy="${+p.at[1]}" r="5"/></g>`).join("")}</svg>
        ${parts.map((p,n) => `<button type="button" class="tag" aria-label="${n + 1} · ${esc(pick(p.name))}" aria-pressed="false" data-part="${n}" style="left:${(p.tag[0]/19.2).toFixed(2)}%;top:${(p.tag[1]/10.8).toFixed(2)}%">${n + 1}</button>`).join("")}
      </div>`;
    }).join("") + '<div class="glow" aria-hidden="true"></div><div id="partName" class="part-name" aria-live="polite" hidden></div>';
    $("framebar").innerHTML = frames.map((f,i) => `<button type="button" data-frame="${i}" aria-label="${esc(pick(f.name))}"><span class="long-label">${esc(pick(f.name))}</span><span class="short-label">${esc(pick(f.short || f.name))}</span></button>`).join("") + '<a id="film" rel="noopener noreferrer" target="_blank"></a>';
    showFrame(state.frame);
  }

  function showFrame(index) {
    state.frame = index;
    const f = frames[index], parts = f.parts || [];
    lockedPart = null;
    document.querySelectorAll(".plate").forEach((p,i) => {
      p.classList.toggle("is-on", i === index);
      p.inert = i !== index;
      p.setAttribute("aria-hidden", String(i !== index));
      p.querySelectorAll("button").forEach(b => b.tabIndex = i === index ? 0 : -1);
    });
    document.querySelectorAll("[data-frame]").forEach((b,i) => b.setAttribute("aria-pressed", String(i === index)));
    for (const id of ["film","mobileFilm"]) {
      const a = $(id);
      a.hidden = !/^https?:\/\//i.test(f.work.url || "");
      if (!a.hidden) { a.href = f.work.url; a.textContent = t("watch"); }
    }
    $("model").textContent = pick(f.work.title);
    $("legend").innerHTML = (parts.length ? `<h2>${esc(t("partsTitle"))}</h2><ol>${parts.map((p,n) => `<li><button type="button" data-part="${n}" aria-pressed="false"><b>${n+1}</b><span>${esc(pick(p.name))}</span></button></li>`).join("")}</ol>` : "") + specRows((f.work.specs || []).slice(0,4));
    light(null);
  }

  function light(part) {
    if (!frames.length) return;
    const label = frames[state.frame].parts?.[part];
    $("stage").classList.toggle("has-focus", Boolean(label));
    document.querySelectorAll(".plate.is-on [data-part], #legend [data-part]").forEach(el => {
      el.classList.toggle("is-lit", el.dataset.part === part);
      if (el.tagName === "BUTTON") el.setAttribute("aria-pressed", String(el.dataset.part === lockedPart));
    });
    const badge = $("partName");
    badge.hidden = !label;
    badge.textContent = label ? String(Number(part)+1).padStart(2,"0") + "　" + pick(label.name) : "";
  }

  function frameForTheme() {
    const i = frames.findIndex(f => f.theme === root.dataset.theme);
    return i < 0 ? 0 : i;
  }

  function bindStage() {
    const stage = $("stage"), legend = $("legend");
    const partOf = e => e.target.closest?.("[data-part]")?.dataset.part ?? null;
    stage.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse" || motion() === "auto") return;
      const box = stage.getBoundingClientRect();
      stage.style.setProperty("--gx", (e.clientX-box.left)+"px");
      stage.style.setProperty("--gy", (e.clientY-box.top)+"px");
    });
    for (const area of [stage,legend]) {
      area.addEventListener("pointerover", e => {
        if (e.pointerType === "mouse") light(partOf(e) ?? lockedPart);
      });
      area.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") light(lockedPart); });
      area.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) light(partOf(e)); });
      area.addEventListener("focusout", () => light(lockedPart));
      area.addEventListener("click", e => {
        const part = partOf(e);
        lockedPart = part === lockedPart ? null : part;
        light(lockedPart);
        if (part !== null && area === legend && lockedPart !== null) {
          const mark = stage.querySelector(".tag.is-lit")?.getBoundingClientRect();
          const head = document.querySelector(".topbar").getBoundingClientRect();
          if (mark && (mark.top < head.bottom + 6 || mark.bottom > innerHeight - 70)) {
            stage.scrollIntoView({block:"center",behavior:motion()});
          }
        }
      });
    }
    $("legendToggle").addEventListener("click", () => foldLegend($("front").dataset.open !== "true"));
    $("framebar").addEventListener("click", e => {
      const b = e.target.closest("[data-frame]");
      if (b) showFrame(Number(b.dataset.frame));
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        if (lockedPart !== null) { lockedPart = null; light(null); }
        else if ($("front").dataset.open === "true") { foldLegend(false); $("legendToggle").focus({preventScroll:true}); }
      }
    });
  }

  /* ---------- 早报 ---------- */
  function renderBrief() {
    const d = state.brief;
    if (!d) return;
    const items = d.items || [];
    const headline = String(d.headline || "").replace(/^\d{4}-\d{2}-\d{2}\s*[·:：-]\s*/, "") || d.date;
    $("issueDate").textContent = t("issueOf", { date: d.date });
    $("issueStats").textContent = [t("count", { n: items.length }), pick(SITE.schedule)].filter(Boolean).join(" · ");
    $("issueTitle").innerHTML = inline(headline).replace(/\b[0-9]+-DoF\b/g, word => '<span class="unit">'+word+'</span>');
    $("issueSummary").innerHTML = inline(d.summary);
    updateSummary();
    $("issueStatus").hidden = true;
    $("items").innerHTML = items.map((item, i) => {
      const adopt = item.verdictType === "adopt";
      const label = state.lang === "zh" && item.verdictLabel ? item.verdictLabel : t(adopt ? "adopt" : "watching");
      const ui = `lang="${root.lang}"`;
      const block = (key, value) => (value ? `<div><dt ${ui}>${esc(t(key))}</dt><dd>${inline(value)}</dd></div>` : "");
      const sources = (item.sources || []).map((s) => link(s.url, esc(s.label || s.url))).join("");
      return `<article class="item">
        <div class="item-side" ${ui}><b>${i + 1}</b><p class="state ${adopt ? "adopt" : ""}">${esc(label)}</p>${item.watchlistTrigger ? `<p class="trigger">${esc(t("trigger"))}</p>` : ""}</div>
        <div class="item-main"><h3>${inline(item.title)}</h3>
          <p class="item-lead">${inline(item.details)}</p>
          <dl>${block("workflow", item.workflow)}${block("scenario", item.scenario)}${block("verdict", item.verdictDetail)}</dl>
          ${sources ? `<p class="sources"><span ${ui}>${esc(t("sources"))}</span>${sources}</p>` : ""}
        </div></article>`;
    }).join("");
    const notes = d.editorial || [];
    $("editorial").hidden = !notes.length;
    $("editorialList").innerHTML = notes.map((e) => `<div><h3>${inline(e.title)}</h3><p>${inline(e.body)}</p></div>`).join("");
    $("endStar").hidden = !SITE.repo;
  }

  function syncStepper() {
    const i = state.dates.indexOf(state.date);
    $("dateSelect").value = state.date;
    $("dateLabel").textContent = state.date || "";
    $("dateSelect").disabled = !state.dates.length;
    $("prevBtn").disabled = i <= 0;
    $("nextBtn").disabled = i < 0 || i >= state.dates.length - 1;
  }

  async function loadDate(date, pushUrl = true) {
    const token = ++loadToken;
    if (!state.dates.includes(date)) return;
    state.date = date;
    state.brief = null;
    summaryExpanded = false;
    syncStepper();
    // Never leave the previous issue under a newly selected date.
    $("issue").setAttribute("aria-busy", "true");
    $("issueStatus").hidden = false;
    $("issueStatus").textContent = t("loading");
    $("editorial").hidden = $("endStar").hidden = true;
    $("summaryToggle").hidden = $("issueSummary").hidden = true;
    $("issueDate").textContent = t("issueOf", { date });
    for (const id of ["items", "issueTitle", "issueSummary", "issueStats", "editorialList"]) {
      $(id).replaceChildren();
    }
    if (pushUrl) {
      const url = new URL(location.href);
      url.searchParams.set("date", date);
      replaceURL(url);
    }
    try {
      const brief = await fetchJson(`data/${date}.json`);
      if (token !== loadToken) return;
      if (brief.date !== date) throw new Error("Issue date mismatch");
      state.brief = brief;
      $("issueStatus").textContent = "";
      renderBrief();
    } catch (err) {
      if (token !== loadToken) return;
      state.brief = null;
      $("issueStatus").hidden = false;
      showError($("issueStatus"), t("loadError", { e: err.message }), () => loadDate(date, pushUrl));
    } finally {
      if (token === loadToken) $("issue").removeAttribute("aria-busy");
    }
  }

  function replaceURL(url) {
    try { history.replaceState(null, "", url); }
    catch { /* Browsers may disallow a new query for local files. */ }
  }

  async function loadManifest() {
    $("issueStatus").hidden = false;
    $("issueStatus").innerHTML = `<p class="status">${esc(t("loading"))}</p>`;
    try {
      const m = (state.manifest = await fetchJson("data/manifest.json"));
      state.dates = [...new Set(m.dates || [])].filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
      renderUpdated();
      $("dateSelect").innerHTML = state.dates.slice().reverse().map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");
      const wanted = new URLSearchParams(location.search).get("date");
      const first = state.dates.includes(wanted) ? wanted : state.dates.includes(m.latest) ? m.latest : state.dates.at(-1);
      if (first) await loadDate(first, false);
      else {
        $("dateSelect").disabled = $("prevBtn").disabled = $("nextBtn").disabled = true;
        $("issueStatus").innerHTML = `<p class="status">${esc(t("empty"))}</p>`;
      }
    } catch (err) {
      showError($("issueStatus"), t("manifestError", { e: err.message }), loadManifest);
    }
  }

  const renderUpdated = () => { $("updatedAt").textContent = state.manifest?.updatedAt ? t("updated", { t: state.manifest.updatedAt }) : ""; };

  /* ---------- 作品 ---------- */
  function renderWorks() {
    $("worksList").innerHTML = works.map((w) => `<article class="work">
      <div class="shots">${(w.frames || []).map((f) => `<div class="shot" style="--ox:${((f.focusX ?? 960) / 19.2).toFixed(1)}%"><img src="${esc(f.image)}" alt="${esc(pick(f.alt))}" width="1920" height="1080" loading="lazy" /></div>`).join("")}</div>
      <div class="work-body"><div class="work-text"><h2>${esc(pick(w.title))}</h2><p>${esc(pick(w.summary))}</p>${w.url ? link(w.url, esc(t("watch")), "watch") : ""}</div>${specRows(w.specs || [])}</div>
    </article>`).join("");
  }

  /* ---------- 风向标 ---------- */
  function renderRadar() {
    if (!state.radar) return;
    const table = (title, rows, noteKey, dateKey, dateOf) => {
      const cols = [t("colTool"), t("colDomain"), t(noteKey), t(dateKey)];
      return `<section class="radar-block radar"><h2><span>${rows.length}</span>${esc(title)}</h2><table>
        <thead><tr>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>
        <tbody lang="zh-CN">${rows.map((r) => `<tr><td>${r.url ? link(r.url, inline(r.name)) : inline(r.name)}</td><td data-l="${esc(cols[1])}">${inline(r.domain)}</td><td data-l="${esc(cols[2])}">${inline(r.note)}</td><td data-l="${esc(cols[3])}">${esc(dateOf(r))}</td></tr>`).join("")}</tbody>
      </table></section>`;
    };
    $("radarList").innerHTML = table(t("adoptedTitle"), state.radar.adopted || [], "colNote", "colDate", (r) => r.date)
      + table(t("watchingTitle"), state.radar.watching || [], "colWatch", "colNext", (r) => r.nextCheck);
  }

  async function loadRadar() {
    try {
      state.radar = await fetchJson("data/radar.json");
      $("radarStatus").textContent = "";
      renderRadar();
    } catch (err) {
      showError($("radarStatus"), t("radarError", { e: err.message }), loadRadar);
    }
  }

  /* ---------- 语言、主题、Tab ---------- */
  function renderText() {
    root.lang = state.lang === "zh" ? "zh-CN" : "en";
    root.dataset.lang = state.lang;
    document.title = pick(SITE.pageTitle) || document.title;
    document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll("[data-i18n-label]").forEach((n) => { n.setAttribute("aria-label", t(n.dataset.i18nLabel)); n.title = t(n.dataset.i18nLabel); });
    document.querySelectorAll("[data-repo]").forEach((n) => { n.hidden = !SITE.repo; if (SITE.repo) n.href = SITE.repo; });
    document.querySelectorAll("[data-content-note]").forEach((n) => { n.textContent = pick(SITE.contentNote); });
    $("tabs").removeAttribute("title");
    $("framebar").removeAttribute("title");
    updateBrand();
    $("headline").textContent = pick(SITE.headline);
    $("intro").textContent = pick(SITE.intro);
    $("links").innerHTML = (SITE.links || []).map((l) => link(l.url, esc(pick(l.label)))).join("");
    $("footerText").textContent = pick(SITE.footer);
    $("langBtn").textContent = t("langButton");
    $("langBtn").setAttribute("aria-label", t("langLabel"));
    $("themeBtn").textContent = t(root.dataset.theme === "dark" ? "toLight" : "toDark");
    renderUpdated();
  }

  function setLang(lang) {
    state.lang = lang;
    save("ai-brief-lang", lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    replaceURL(url);
    renderText();
    renderStage();
    renderWorks();
    renderRadar();
    renderBrief();
    if (!state.brief) loadManifest();
    if (!state.radar && $("radarStatus").textContent) loadRadar();
    moveMarker();
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    save("ai-brief-theme", theme);
    $("themeBtn").textContent = t(theme === "dark" ? "toLight" : "toDark");
    if (frames.length) showFrame(frameForTheme());
  }

  const TABS = works.length ? ["brief", "works", "radar"] : ["brief", "radar"];
  function route(first) {
    const hash = location.hash.slice(1);
    const tab = TABS.includes(hash) ? hash : hash === "issue" || first ? "brief" : hash ? state.tab : "brief";
    const changed = tab !== state.tab;
    state.tab = tab;
    for (const name of ["brief", "works", "radar"]) $(`view-${name}`).hidden = name !== tab;
    document.querySelectorAll("[data-tab]").forEach((a) => {
      a.hidden = !TABS.includes(a.dataset.tab);
      if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    moveMarker();
    if (changed && hash !== "issue") window.scrollTo(0, 0);
  }

  function moveMarker() {
    const a = $("tabs").querySelector("[aria-current]");
    if (!a) return;
    $("tabs").style.setProperty("--x", `${a.offsetLeft}px`);
    $("tabs").style.setProperty("--w", a.offsetWidth / 100);
  }

  function boot() {
    state.frame = frameForTheme();
    renderText();
    renderStage();
    bindStage();
    renderWorks();
    route(true);

    $("langBtn").addEventListener("click", () => setLang(state.lang === "zh" ? "en" : "zh"));
    $("themeBtn").addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));
    $("dateSelect").addEventListener("change", (e) => loadDate(e.target.value));
    const step = (n) => { const d = state.dates[state.dates.indexOf(state.date) + n]; if (d) loadDate(d); };
    $("prevBtn").addEventListener("click", () => step(-1));
    $("nextBtn").addEventListener("click", () => step(1));
    document.querySelectorAll('.topbar a[href^="#"]').forEach((a) => a.addEventListener("click", () => {
      if (a.hash === location.hash) window.scrollTo({ top: 0, behavior: motion() });
    }));
    window.addEventListener("hashchange", () => route(false));
    window.addEventListener("resize", () => { updateBrand(); moveMarker(); });
    $("summaryToggle").addEventListener("click", () => {
      summaryExpanded = !summaryExpanded;
      updateSummary();
    });
    folded.addEventListener("change", () => { updateSummary(); foldLegend(false); });
    window.addEventListener("pageshow", moveMarker);

    $("prevBtn").disabled = $("nextBtn").disabled = $("dateSelect").disabled = true;
    loadManifest();
    loadRadar();
  }

  boot();
})();
