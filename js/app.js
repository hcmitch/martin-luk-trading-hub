/* =========================================================
   Martin Luk x Qullamaggie Unified Trading Hub Controller
   Combines Live Daily Radar, Forward Performance Tracker,
   Personal Trade Journal, AND Complete 8-Module Academy!
   ========================================================= */

(function () {
  const ACADEMY_KEY = "martin_luk_academy_v1";
  const JOURNAL_KEY = "ql_radar_personal_journal_v1";
  const SIZER_KEY = "ql_radar_sizer_prefs_v1";

  const DB = window.WATCHLIST_DB || null;

  const STRAT_META = {
    LUK_PULLBACK: { label: "Martin Luk 回調", cls: "b-luk" },
    QULLA_BREAKOUT: { label: "Qullamaggie 突破", cls: "b-qulla" },
    EP_RADAR: { label: "EP 催化劑跳空", cls: "b-ep" },
    LUK_SHORT_50EMA: { label: "50 EMA 破位做空", cls: "b-short" }
  };

  const STATUS_META = {
    RUNNER: { label: "🔥 RUNNER (+3R+)", cls: "b-luk" },
    ACTIVE: { label: "🟢 持倉中 ACTIVE", cls: "b-qulla" },
    CLOSED_TRAIL: { label: "✅ 9EMA 止盈平倉", cls: "b-violet" },
    CLOSED_BE: { label: "⚪ 保本離場", cls: "b-muted" },
    STOPPED: { label: "🔴 觸發止損 -1R", cls: "b-short" },
    WATCHING: { label: "👀 等待觸發", cls: "b-ep" },
    EXPIRED: { label: "⌛ 3日未觸發失效", cls: "b-muted" }
  };

  const defaultAcademy = {
    activeTab: "watchlist",
    activeModuleId: "m0",
    activeAtlasId: "setup_a",
    completedModules: [],
    completedWeeks: [],
    checklist: {},
    quizAnswers: {}
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
    } catch {
      return { ...fallback };
    }
  }

  function loadArr(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  let academy = loadJson(ACADEMY_KEY, defaultAcademy);
  const radar = {
    stratFilter: "ALL",
    diffFilter: "ALL",
    search: "",
    sortBy: "score",
    selectedSymbol: null,
    themeMetric: "r5d",
    themeLookupQuery: "",
    selectedThemeId: null,
    rrgMode: "sectors",
    rrgTrailDays: 3,
    rrgAutoZoom: true,
    rrgHighlight: null,
    perfStrat: "ALL",
    perfStatus: "ALL",
    perfSearch: "",
    sizerPrefs: loadJson(SIZER_KEY, { equity: 20000, riskPct: 0.3 }),
    journal: loadArr(JOURNAL_KEY)
  };

  const VALID_TABS = ["watchlist", "themes", "performance", "journal", "automation", "overview", "lessons", "atlas", "calculator", "routine", "quiz"];
  if (!VALID_TABS.includes(academy.activeTab)) academy.activeTab = "watchlist";

  function saveAcademy() {
    saveJson(ACADEMY_KEY, academy);
    updateSidebarStats();
  }

  function stratBadge(code) {
    const m = STRAT_META[code] || { label: code, cls: "b-muted" };
    return `<span class="badge ${m.cls}">${m.label}</span>`;
  }

  function statusBadge(code) {
    const m = STATUS_META[code] || { label: code, cls: "b-muted" };
    return `<span class="badge ${m.cls}">${m.label}</span>`;
  }

  function fmtSign(v, suffix = "%") {
    const num = Number(v || 0);
    return `${num > 0 ? "+" : ""}${num.toFixed(2)}${suffix}`;
  }

  /* ---------------------------------------------------------
     Live Dual Clock (HKT / US ET) & Sidebar Badges
     --------------------------------------------------------- */
  function updateClocks() {
    const now = new Date();
    const fmt = (tz) =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: tz,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(now);

    const hktStr = fmt("Asia/Hong_Kong");
    const etStr = fmt("America/New_York");

    const etParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hour12: false
    }).formatToParts(now);

    const weekday = etParts.find((p) => p.type === "weekday")?.value || "Mon";
    const etH = parseInt(etParts.find((p) => p.type === "hour")?.value || "0", 10);
    const etM = parseInt(etParts.find((p) => p.type === "minute")?.value || "0", 10);
    const etMin = etH * 60 + etM;
    const isWeekend = weekday === "Sat" || weekday === "Sun";

    let statusText = "休市覆盤";
    let statusClass = "";
    let hint = "適合翻看今日 Watchlist、畫 AVWAP 及溫習學院課程。";

    if (isWeekend) {
      statusText = "週末深研";
      hint = "週末深度功課：覆盤 Tracker 表現，整理下週 3–5 隻焦點股。";
    } else if (etMin >= 480 && etMin < 570) {
      statusText = "盤前準備";
      statusClass = "prep";
      hint = "香港盤前準備期：先執行 UPDATE_WATCHLIST.bat 計定股數！";
    } else if (etMin >= 570 && etMin < 630) {
      statusText = "開市黃金1H";
      statusClass = "open";
      hint = "美股開市首小時：80% A+ 回調收回與 EP 扳機出現期！";
    } else if (etMin >= 630 && etMin < 960) {
      statusText = "美股盤中";
      statusClass = "open";
      hint = "確認硬止損與 +3R/+5R 價位提醒已設好，無需頻繁盯盤。";
    }

    document.getElementById("hktClock").textContent = hktStr;
    document.getElementById("etClock").textContent = etStr;
    const p1 = document.getElementById("marketStatusPill");
    if (p1) { p1.textContent = statusText; p1.className = `status-pill ${statusClass}`; }
    const p2 = document.getElementById("mobileStatusPill");
    if (p2) { p2.textContent = statusText; p2.className = `status-pill ${statusClass}`; }
    document.getElementById("routineHint").textContent = hint;
  }

  function updateSidebarStats() {
    const totalMods = window.MartinData.modules.length;
    const doneMods = academy.completedModules.length;
    const pct = Math.round((doneMods / totalMods) * 100);
    document.getElementById("progressPercent").textContent = `${pct}%`;
    document.getElementById("progressFill").style.width = `${pct}%`;
    document.getElementById("completedLessonsText").textContent = `已完成 ${doneMods} / ${totalMods} 單元`;

    const qTotal = window.MartinData.quiz.length;
    const qAns = Object.keys(academy.quizAnswers).length;
    const qOk = window.MartinData.quiz.filter((q) => academy.quizAnswers[q.id] === q.correct).length;
    document.getElementById("quizScoreBadge").textContent = qAns > 0 ? `測驗 ${qOk}/${qTotal}` : "測驗未完成";

    document.getElementById("navWatchlistCount").textContent = DB ? `${(DB.todayPicks || []).length}` : "0";
    const tEl = document.getElementById("navThemesCount");
    if (tEl) tEl.textContent = DB && DB.themes ? `${DB.themes.length}` : "14";
    document.getElementById("navHistoryCount").textContent = DB ? `${(DB.history || []).length}` : "0";
    document.getElementById("navJournalCount").textContent = `${radar.journal.length}`;
  }

  /* ---------------------------------------------------------
     Top Live Market Regime Banner
     --------------------------------------------------------- */
  function renderRegimeBanner() {
    const bar = document.getElementById("regimeBar");
    if (!DB || !DB.regime) {
      bar.innerHTML = `<span class="regime-advice">⚠️ 尚未載入掃描數據，請雙擊資料夾內嘅 <code>UPDATE_WATCHLIST.bat</code> 更新今日 Watchlist。</span>`;
      return;
    }
    const r = DB.regime;
    const indicesHtml = (r.indices || [])
      .map(
        (ix) => `
        <div class="idx-chip">
          <strong class="mono">${ix.symbol}</strong>
          <span class="mono">$${ix.close}</span>
          <span class="mono ${ix.chgPct >= 0 ? "text-emerald" : "text-crimson"}">${ix.chgPct >= 0 ? "+" : ""}${ix.chgPct}%</span>
          <span class="ma-dots">
            <span class="ma-dot ${ix.above9 ? "ok" : "bad"}" title="9 EMA: $${ix.ema9}">9E</span>
            <span class="ma-dot ${ix.above21 ? "ok" : "bad"}" title="21 EMA: $${ix.ema21}">21E</span>
            <span class="ma-dot ${ix.above50 ? "ok" : "bad"}" title="50 EMA: $${ix.ema50}">50E</span>
          </span>
        </div>
      `
      )
      .join("");

    bar.innerHTML = `
      <div class="regime-status">
        <span class="regime-badge ${r.status}">● ${r.label}</span>
        <span class="regime-advice">美股日期 <strong class="mono text-cyan">${DB.marketDate}</strong> · ${r.advice}</span>
      </div>
      <div class="indices-strip">${indicesHtml}</div>
    `;
  }

  /* ---------------------------------------------------------
     Navigation Switcher
     --------------------------------------------------------- */
  function switchTab(tabId) {
    academy.activeTab = tabId;
    saveAcademy();

    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabId);
    });
    document.querySelectorAll(".mob-tab").forEach((b) => {
      const m = b.dataset.mobtab;
      b.classList.toggle("active", m === tabId || (m === "more" && !["watchlist", "themes", "performance", "lessons"].includes(tabId)));
    });
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.id === `view-${tabId}`);
    });
    document.getElementById("sidebar").classList.remove("open");
    const bd = document.getElementById("mobileBackdrop");
    if (bd) bd.classList.remove("open");

    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderCurrentView() {
    switch (academy.activeTab) {
      case "watchlist": renderWatchlist(); break;
      case "themes": renderThemes(); break;
      case "performance": renderPerformance(); break;
      case "journal": renderJournal(); break;
      case "automation": renderAutomation(); break;
      case "overview": renderOverview(); break;
      case "lessons": renderLessons(); break;
      case "atlas": renderAtlas(); break;
      case "calculator": renderCalculator(); break;
      case "routine": renderRoutine(); break;
      case "quiz": renderQuiz(); break;
    }
  }

  /* =========================================================
     RADAR SECTION (4 VIEWS)
     ========================================================= */

  /* VIEW 1: Daily Watchlist + NEW / KEPT / REMOVED Multi-Day Diff */
  function renderWatchlist() {
    const el = document.getElementById("view-watchlist");
    if (!DB) {
      el.innerHTML = `<div class="card"><h3>⚠️ 尚未有 Watchlist 數據</h3><p class="text-muted" style="margin-top:8px;">請先雙擊資料夾內嘅 <code>UPDATE_WATCHLIST.bat</code> 執行今日掃描。</p></div>`;
      return;
    }
    const allPicks = DB.todayPicks || [];
    const removedPicks = DB.removedPicks || [];
    const timeline = DB.dailyTimeline || [];
    const diff = DB.diffSummary || {
      newCount: allPicks.filter((p) => p.listStatus === "NEW").length,
      keptCount: allPicks.filter((p) => p.listStatus === "KEPT").length,
      removedCount: removedPicks.length
    };

    const counts = { ALL: allPicks.length, LUK_PULLBACK: 0, QULLA_BREAKOUT: 0, EP_RADAR: 0, LUK_SHORT_50EMA: 0 };
    allPicks.forEach((p) => { if (counts[p.strategy] !== undefined) counts[p.strategy]++; });

    let rows = allPicks.filter((p) => {
      if (radar.stratFilter !== "ALL" && p.strategy !== radar.stratFilter) return false;
      if (radar.diffFilter === "NEW" && p.listStatus !== "NEW") return false;
      if (radar.diffFilter === "KEPT" && p.listStatus !== "KEPT") return false;
      if (radar.search && !p.symbol.toLowerCase().includes(radar.search.toLowerCase()) && !(p.name || "").toLowerCase().includes(radar.search.toLowerCase())) return false;
      return true;
    });

    rows.sort((a, b) => {
      if (radar.sortBy === "adr") return b.adr - a.adr;
      if (radar.sortBy === "rs") return b.rs - a.rs;
      if (radar.sortBy === "stop") return a.stopPct - b.stopPct;
      return b.score - a.score;
    });

    if (!radar.selectedSymbol || !rows.some((r) => r.symbol === radar.selectedSymbol)) {
      radar.selectedSymbol = rows.length > 0 ? rows[0].symbol : null;
    }
    const sel = rows.find((r) => r.symbol === radar.selectedSymbol) || null;

    const showRemovedOnly = radar.diffFilter === "REMOVED";

    const removedSectionHtml = `
      <div class="card" style="margin-top:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <h3 style="font-size:0.98rem;font-weight:800;">近期移出 Watchlist 名單 (REMOVED · ${removedPicks.length} 隻)</h3>
            <p class="text-muted" style="font-size:0.78rem;">曾經喺過去 4 個交易日入選，今日正式被移出名單嘅股票，連同現價變動及系統診斷移出原因：</p>
          </div>
        </div>
        <div class="table-wrap" style="border:none;">
          <table class="radar-table">
            <thead>
              <tr>
                <th>狀態</th>
                <th>股票</th>
                <th>原策略</th>
                <th>入選 → 最後留榜</th>
                <th>入選價 → 現價</th>
                <th>移出原因診斷</th>
              </tr>
            </thead>
            <tbody>
              ${
                removedPicks.length === 0
                  ? `<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--text-muted);">過去幾日未有移出股票。</td></tr>`
                  : removedPicks
                      .map(
                        (rm) => `
                    <tr>
                      <td><span class="badge b-short">❌ REMOVED</span></td>
                      <td><a href="https://www.tradingview.com/chart/?symbol=${encodeURIComponent(rm.symbol)}" target="_blank" style="color:var(--text-primary);font-weight:900;text-decoration:none;" class="mono">${rm.symbol} ↗</a></td>
                      <td>${stratBadge(rm.strategy)}</td>
                      <td class="mono text-muted" style="font-size:0.75rem;">${rm.addedDate} → ${rm.lastOnDate}</td>
                      <td class="mono" style="font-size:0.78rem;">
                        $${rm.prevClose} → <strong>$${rm.curPrice}</strong>
                        <span class="${rm.chgSinceAdd >= 0 ? "text-emerald" : "text-crimson"}" style="font-weight:800;margin-left:4px;">(${rm.chgSinceAdd >= 0 ? "+" : ""}${rm.chgSinceAdd}%)</span>
                      </td>
                      <td style="font-size:0.79rem;color:var(--text-secondary);">${rm.removeReason}</td>
                    </tr>
                  `
                      )
                      .join("")
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    const timelineHtml = timeline.length > 0
      ? `
        <div class="card" style="margin-top:16px;">
          <h3 style="font-size:0.92rem;font-weight:800;margin-bottom:8px;">🗓️ 近 ${timeline.length} 個交易日 Watchlist 演變記錄</h3>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${timeline
              .map(
                (t) => `
              <div style="display:flex;align-items:baseline;gap:10px;font-size:0.78rem;background:var(--bg-input);padding:7px 10px;border-radius:7px;border:1px solid var(--border);flex-wrap:wrap;">
                <span class="mono text-cyan" style="font-weight:800;min-width:92px;">${t.date}</span>
                <span class="badge b-muted">${t.count} 隻</span>
                <span class="mono" style="color:var(--text-secondary);">${(t.symbols || []).join(" · ")}</span>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `
      : "";

    el.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">📡 今日動能 Watchlist 雷達（美股收市：${DB.marketDate}）</h2>
          <p class="section-sub">掃描 ${DB.universeCount} 隻美股 · 最後更新 ${DB.generatedAtEst || DB.generatedAtHkt} · 自動標記「🆕 今日新入選 / 🔁 續留 / ❌ 已移出」</p>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" data-jump="lessons">🌱 完全新手由第 0 課開始</button>
          <button class="btn btn-secondary btn-sm" data-jump="routine">☑ 進場 10 項檢核表</button>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:14px;">
        <div class="kpi-card">
          <div class="kpi-label">今日總 Watchlist</div>
          <div class="kpi-val text-cyan">${allPicks.length}</div>
          <div class="kpi-sub">Luk 回調 ${counts.LUK_PULLBACK} · Qulla 突破 ${counts.QULLA_BREAKOUT} · EP ${counts.EP_RADAR} · 空 ${counts.LUK_SHORT_50EMA}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">🆕 今日新入選 (NEW)</div>
          <div class="kpi-val text-emerald">${diff.newCount}</div>
          <div class="kpi-sub">昨日唔喺名單、今日新出現嘅機會</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">🔁 連續續留 (KEPT)</div>
          <div class="kpi-val text-amber">${diff.keptCount}</div>
          <div class="kpi-sub">連續多日保持靚結構、值得重點跟進</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">❌ 近期移出 (REMOVED)</div>
          <div class="kpi-val text-crimson">${diff.removedCount}</div>
          <div class="kpi-sub">已拉升遠離買點或跌穿支撐（見下方詳表）</div>
        </div>
      </div>

      <!-- Diff Status Tabs -->
      <div class="filter-bar" style="margin-bottom:8px;">
        <div class="pill-group">
          <button class="filter-pill ${radar.diffFilter === "ALL" ? "active" : ""}" data-df="ALL">全部今日名單 (${allPicks.length})</button>
          <button class="filter-pill ${radar.diffFilter === "NEW" ? "active" : ""}" data-df="NEW">🆕 只看今日新增 (${diff.newCount})</button>
          <button class="filter-pill ${radar.diffFilter === "KEPT" ? "active" : ""}" data-df="KEPT">🔁 只看續留股 (${diff.keptCount})</button>
          <button class="filter-pill ${radar.diffFilter === "REMOVED" ? "active" : ""}" data-df="REMOVED" style="border-color:rgba(244,63,94,0.45);color:var(--crimson);">❌ 只看移出名單 REMOVED (${diff.removedCount})</button>
        </div>
      </div>

      ${
        showRemovedOnly
          ? removedSectionHtml + timelineHtml
          : `
      <div class="filter-bar">
        <div class="pill-group">
          <button class="filter-pill ${radar.stratFilter === "ALL" ? "active" : ""}" data-sf="ALL">全部策略 (${counts.ALL})</button>
          <button class="filter-pill ${radar.stratFilter === "LUK_PULLBACK" ? "active" : ""}" data-sf="LUK_PULLBACK">🟢 Martin Luk 回調 (${counts.LUK_PULLBACK})</button>
          <button class="filter-pill ${radar.stratFilter === "QULLA_BREAKOUT" ? "active" : ""}" data-sf="QULLA_BREAKOUT">🔵 Qullamaggie 突破 (${counts.QULLA_BREAKOUT})</button>
          <button class="filter-pill ${radar.stratFilter === "EP_RADAR" ? "active" : ""}" data-sf="EP_RADAR">🟡 EP 跳空 (${counts.EP_RADAR})</button>
          <button class="filter-pill ${radar.stratFilter === "LUK_SHORT_50EMA" ? "active" : ""}" data-sf="LUK_SHORT_50EMA">🔴 50 EMA 做空 (${counts.LUK_SHORT_50EMA})</button>
        </div>
        <div class="controls-right">
          <input class="input-box" id="wlSearch" placeholder="搜尋代號..." value="${radar.search}" style="width:140px;" />
          <select class="input-box" id="wlSort">
            <option value="score" ${radar.sortBy === "score" ? "selected" : ""}>排序：評分</option>
            <option value="stop" ${radar.sortBy === "stop" ? "selected" : ""}>排序：止損最窄</option>
            <option value="rs" ${radar.sortBy === "rs" ? "selected" : ""}>排序：RS 最強</option>
            <option value="adr" ${radar.sortBy === "adr" ? "selected" : ""}>排序：ADR%</option>
          </select>
        </div>
      </div>

      <div class="radar-split">
        <div class="table-wrap">
          <table class="radar-table">
            <thead>
              <tr>
                <th>動態</th>
                <th>股票</th>
                <th>策略</th>
                <th>評分</th>
                <th>收市價</th>
                <th>ADR%</th>
                <th>進場 / 止損</th>
              </tr>
            </thead>
            <tbody>
              ${
                rows.length === 0
                  ? `<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted);">沒有符合篩選條件嘅股票。</td></tr>`
                  : rows
                      .map((p) => {
                        const statusPill =
                          p.listStatus === "KEPT"
                            ? `<span class="badge b-ep" title="首次入選 ${p.firstSeenDate}">🔁 第${p.daysOnList || 2}日</span>`
                            : `<span class="badge b-luk">🆕 NEW</span>`;
                        return `
                    <tr class="${sel && sel.symbol === p.symbol ? "selected" : ""}" data-pick="${p.symbol}">
                      <td>${statusPill}</td>
                      <td class="sym-cell">
                        <strong>${p.symbol} ${p.isInsideDay ? `<span title="Inside Day 孕線" style="color:var(--amber);font-size:0.72rem;">★ID</span>` : ""}</strong>
                        <span>${p.name || ""}</span>
                      </td>
                      <td>${stratBadge(p.strategy)}</td>
                      <td>
                        <div class="score-bar-wrap">
                          <span class="mono" style="font-weight:800;">${p.score}</span>
                          <div class="score-bar"><div class="score-fill" style="width:${p.score}%"></div></div>
                        </div>
                      </td>
                      <td class="mono">
                        $${p.close}
                        <div style="font-size:0.69rem;" class="${p.chgPct >= 0 ? "text-emerald" : "text-crimson"}">${p.chgPct >= 0 ? "+" : ""}${p.chgPct}%</div>
                      </td>
                      <td class="mono text-amber">${p.adr}%</td>
                      <td class="mono" style="font-size:0.76rem;">
                        <span class="text-emerald">$${p.entry}</span> / <span class="text-crimson">$${p.stop}</span>
                        <div style="font-size:0.68rem;" class="${p.stopPct <= 3.5 ? "text-emerald" : "text-muted"}">止損 ${p.stopPct}% · RS ${p.rs}</div>
                      </td>
                    </tr>
                  `;
                      })
                      .join("")
              }
            </tbody>
          </table>
        </div>

        <div class="inspector" id="inspectorPanel">
          ${sel ? buildInspectorHtml(sel) : `<div class="text-muted" style="text-align:center;padding:36px;">點選左側任何股票查看實時 K 線與倉位。</div>`}
        </div>
      </div>

      ${removedSectionHtml}
      ${timelineHtml}
      `
      }
    `;

    el.querySelectorAll("[data-jump]").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.jump)));
    el.querySelectorAll("[data-df]").forEach((b) => b.addEventListener("click", () => { radar.diffFilter = b.dataset.df; renderWatchlist(); }));
    el.querySelectorAll("[data-sf]").forEach((b) => b.addEventListener("click", () => { radar.stratFilter = b.dataset.sf; renderWatchlist(); }));

    const sEl = document.getElementById("wlSearch");
    if (sEl) {
      sEl.addEventListener("input", () => {
        radar.search = sEl.value;
        renderWatchlist();
        const s2 = document.getElementById("wlSearch");
        if (s2) { s2.focus(); s2.setSelectionRange(s2.value.length, s2.value.length); }
      });
    }
    const sortEl = document.getElementById("wlSort");
    if (sortEl) sortEl.addEventListener("change", (e) => { radar.sortBy = e.target.value; renderWatchlist(); });
    el.querySelectorAll("[data-pick]").forEach((tr) => tr.addEventListener("click", () => { radar.selectedSymbol = tr.dataset.pick; renderWatchlist(); }));

    if (!showRemovedOnly && sel) {
      window.RadarCharts.renderStockChart(sel, "stockSvgChart", "stockChartTip");
      bindInspectorSizer(sel);
    }
  }

  function buildInspectorHtml(p) {
    const isLong = p.side === "LONG";
    return `
      <div class="inspector-head">
        <div>
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
            <h3 class="mono" style="font-size:1.3rem;font-weight:900;">${p.symbol}</h3>
            ${stratBadge(p.strategy)}
            <span class="badge b-muted">評分 ${p.score}</span>
          </div>
          <div style="font-size:0.75rem;color:var(--text-secondary);margin-top:2px;">${p.name || ""} · 1M <span class="mono">${p.r1m >= 0 ? "+" : ""}${p.r1m}%</span> · 3M <span class="mono">${p.r3m >= 0 ? "+" : ""}${p.r3m}%</span></div>
        </div>
        <div style="display:flex;gap:6px;">
          <a class="btn btn-secondary btn-sm" href="https://www.tradingview.com/chart/?symbol=${encodeURIComponent(p.symbol)}" target="_blank">TradingView ↗</a>
          <button class="btn btn-primary btn-sm" id="btnAddJournal">+ 加入筆記</button>
        </div>
      </div>

      <div style="font-size:0.79rem;background:var(--bg-input);border-left:3px solid var(--cyan);padding:7px 10px;border-radius:6px;color:var(--text-secondary);">
        <strong style="color:var(--text-primary);">入選理由：</strong>${p.reason}
      </div>

      <div class="chart-box">
        <div class="chart-tooltip" id="stockChartTip">滑鼠移至 K 線查看數值...</div>
        <div id="stockSvgChart"></div>
        <div style="display:flex;flex-wrap:wrap;gap:9px;font-size:0.69rem;color:var(--text-muted);margin-top:5px;">
          <span><strong style="color:#38bdf8">— 9 EMA</strong></span>
          <span><strong style="color:#a78bfa">— 21 EMA</strong></span>
          <span><strong style="color:#fb923c">— 50 EMA</strong></span>
          <span><strong style="color:#f59e0b">--- 高點 AVWAP (${p.anchorDate || ""})</strong></span>
          <span><strong style="color:#10b981">--- 進場 $${p.entry}</strong></span>
          <span><strong style="color:#f43f5e">--- 止損 $${p.stop}</strong></span>
        </div>
      </div>

      <div class="mini-sizer">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:0.78rem;color:var(--emerald);">⊞ 即時微止損倉位計算（${isLong ? "做多" : "做空"}）</strong>
          <span class="mono" style="font-size:0.72rem;color:var(--text-muted);">止損寬度 ${p.stopPct}%</span>
        </div>
        <div class="mini-sizer-grid">
          <div class="mini-field"><label>帳戶資金 ($)</label><input type="number" id="inEq" value="${radar.sizerPrefs.equity}" step="500" /></div>
          <div class="mini-field"><label>單筆風險 (%)</label><input type="number" id="inRisk" value="${radar.sizerPrefs.riskPct}" step="0.05" min="0.1" max="2" /></div>
          <div class="mini-field"><label>建議股數</label><input type="text" id="outShares" readonly style="color:var(--emerald);font-weight:800;" /></div>
        </div>
        <div id="miniSizerTargets" style="font-size:0.74rem;color:var(--text-secondary);margin-top:7px;line-height:1.48;"></div>
      </div>
    `;
  }

  function bindInspectorSizer(p) {
    const inEq = document.getElementById("inEq");
    const inRisk = document.getElementById("inRisk");
    const outShares = document.getElementById("outShares");
    const targetsEl = document.getElementById("miniSizerTargets");

    function calc() {
      const eq = parseFloat(inEq.value) || 20000;
      const rPct = parseFloat(inRisk.value) || 0.5;
      radar.sizerPrefs = { equity: eq, riskPct: rPct };
      saveJson(SIZER_KEY, radar.sizerPrefs);

      const riskUsd = eq * (rPct / 100);
      const diff = Math.max(0.01, Math.abs(p.entry - p.stop));
      const shares = Math.floor(riskUsd / diff);
      const posVal = shares * p.entry;
      const trimSh = Math.max(1, Math.round(shares * 0.15));
      const sign = p.side === "LONG" ? 1 : -1;

      outShares.value = `${shares} 股`;
      targetsEl.innerHTML = `
        1R 風險 <strong class="mono text-amber">$${riskUsd.toFixed(0)}</strong> · 市值 <strong class="mono">$${posVal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong> (${((posVal / eq) * 100).toFixed(0)}% 資金)<br/>
        <strong>賣出路線：</strong>+3R <span class="mono text-amber">$${(p.entry + sign * diff * 3).toFixed(2)}</span> → +5R <span class="mono text-emerald">$${(p.entry + sign * diff * 5).toFixed(2)}</span>（減 15% = <strong>${trimSh} 股</strong>）→ +10R <span class="mono text-cyan">$${(p.entry + sign * diff * 10).toFixed(2)}</span>
      `;
    }

    inEq.addEventListener("input", calc);
    inRisk.addEventListener("input", calc);
    calc();

    document.getElementById("btnAddJournal").addEventListener("click", () => {
      if (radar.journal.some((j) => j.symbol === p.symbol && j.date === DB.marketDate)) {
        alert(`${p.symbol} (${DB.marketDate}) 已經喺你嘅實戰筆記入面！`);
        return;
      }
      radar.journal.unshift({
        id: `${Date.now()}`,
        date: DB.marketDate,
        symbol: p.symbol,
        strategy: p.strategy,
        side: p.side,
        entry: p.entry,
        stop: p.stop,
        exit: "",
        notes: p.reason
      });
      saveJson(JOURNAL_KEY, radar.journal);
      updateSidebarStats();
      alert(`已將 ${p.symbol} 加入「我的實戰筆記」！`);
    });
  }

  /* VIEW 1.5: Hot Themes, Sectors & Sub-Sectors Radar + Beginner Discovery Guide */
  function renderThemes() {
    const el = document.getElementById("view-themes");
    const themes = (DB && DB.themes) ? DB.themes : [];
    if (themes.length === 0) {
      el.innerHTML = `<div class="card"><h3>⚠️ 尚未載入板塊數據</h3><p class="text-muted" style="margin-top:8px;">請先雙擊 <code>UPDATE_WATCHLIST.bat</code> 更新數據。</p></div>`;
      return;
    }

    const spy = (DB && DB.spyBench) ? DB.spyBench : { r1d: 0, r5d: 0, r1m: 0, r3m: 0 };
    const metricMap = {
      r1d: { label: "今日表現 (1D)", spyVal: spy.r1d },
      r5d: { label: "近 5 日輪動 (1週)", spyVal: spy.r5d },
      r1m: { label: "近 1 個月趨勢 (1M)", spyVal: spy.r1m },
      r3m: { label: "近 3 個月主線 (3M)", spyVal: spy.r3m }
    };
    const mInfo = metricMap[radar.themeMetric] || metricMap.r5d;

    const sortedThemes = [...themes].sort((a, b) => Number(b[radar.themeMetric] || 0) - Number(a[radar.themeMetric] || 0));
    const q = (radar.themeLookupQuery || "").trim().toLowerCase();

    // Bidirectional Lookup:
    // 1) Find matching stocks across all themes by ticker or company name
    const matchedStockEntries = [];
    if (q.length > 0) {
      sortedThemes.forEach((t) => {
        (t.members || []).forEach((m) => {
          if (m.symbol.toLowerCase().includes(q) || (m.name || "").toLowerCase().includes(q)) {
            matchedStockEntries.push({ stock: m, theme: t });
          }
        });
      });
    }

    // 2) Filter themes matching theme name, category, desc, OR containing matching ticker
    const visibleThemes = q.length === 0
      ? sortedThemes
      : sortedThemes.filter((t) => {
          if ((t.name || "").toLowerCase().includes(q) || (t.category || "").toLowerCase().includes(q) || (t.desc || "").toLowerCase().includes(q)) return true;
          return (t.members || []).some((m) => m.symbol.toLowerCase().includes(q) || (m.name || "").toLowerCase().includes(q));
        });

    if (!radar.selectedThemeId || !visibleThemes.some((t) => t.id === radar.selectedThemeId)) {
      radar.selectedThemeId = visibleThemes.length > 0 ? visibleThemes[0].id : sortedThemes[0].id;
    }
    const selTheme = sortedThemes.find((t) => t.id === radar.selectedThemeId) || sortedThemes[0];

    const stageCls = (code) => {
      if (code === "HOT") return "b-luk";
      if (code === "ROTATING_IN") return "b-qulla";
      if (code === "WEAK") return "b-short";
      return "b-ep";
    };

    // Reverse Stock Lookup Banner (when user searches a ticker like MU / NVDA / ANET)
    const reverseLookupHtml = q.length > 0 && matchedStockEntries.length > 0
      ? `
        <div class="card" style="margin-bottom:16px;border-color:var(--border-strong);">
          <div style="font-size:0.84rem;font-weight:700;margin-bottom:8px;">股票反查結果：「${radar.themeLookupQuery.toUpperCase()}」所屬板塊與概念（共 ${matchedStockEntries.length} 項匹配）</div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${matchedStockEntries.slice(0, 8).map(({ stock, theme }) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:var(--bg-input);padding:9px 12px;border-radius:8px;border:1px solid var(--border);">
                <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
                  <strong class="mono" style="font-size:0.95rem;">${stock.symbol}</strong>
                  <span class="text-muted" style="font-size:0.76rem;">${stock.name || ""}</span>
                  <span class="badge b-muted">${theme.category}</span>
                  <button class="btn btn-secondary btn-sm" data-tcard="${theme.id}">${theme.name}（查看同業）</button>
                </div>
                <div class="mono" style="font-size:0.78rem;display:flex;gap:10px;align-items:center;">
                  <span>$${stock.close}</span>
                  <span class="${stock.r5d >= 0 ? "text-emerald" : "text-crimson"}">5D ${stock.r5d >= 0 ? "+" : ""}${stock.r5d}%</span>
                  <span class="${stock.r1m >= 0 ? "text-emerald" : "text-crimson"}">1M ${stock.r1m >= 0 ? "+" : ""}${stock.r1m}%</span>
                  <span>RS ${stock.rs}</span>
                  <a class="btn btn-ghost btn-sm" href="https://www.tradingview.com/chart/?symbol=${encodeURIComponent(stock.symbol)}" target="_blank">TV ↗</a>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `
      : "";

    // Complete All-Themes Directory Table (shows EVERY theme + performance + all constituent tickers)
    const directoryRowsHtml = visibleThemes
      .map((t) => {
        const isSel = t.id === selTheme.id;
        const tickerPills = (t.members || [])
          .map((m) => {
            const hi = q && m.symbol.toLowerCase().includes(q);
            const col = m.inWl ? "var(--emerald)" : hi ? "#fff" : "var(--text-secondary)";
            const bg = m.inWl ? "var(--emerald-soft)" : hi ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.05)";
            return `<a href="https://www.tradingview.com/chart/?symbol=${encodeURIComponent(m.symbol)}" target="_blank" title="${m.symbol}: 5D ${m.r5d >= 0 ? "+" : ""}${m.r5d}% | 1M ${m.r1m >= 0 ? "+" : ""}${m.r1m}% | RS ${m.rs}" class="mono" style="display:inline-block;padding:2px 6px;margin:2px 3px 2px 0;border-radius:5px;font-size:0.72rem;font-weight:600;text-decoration:none;color:${col};background:${bg};">${m.symbol}${m.inWl ? "★" : ""}</a>`;
          })
          .join("");
        return `
          <tr class="${isSel ? "selected" : ""}" data-tcard="${t.id}">
            <td>
              <div style="font-weight:700;font-size:0.86rem;">${t.name}</div>
              <div style="font-size:0.7rem;color:var(--text-muted);">${t.category} · 企穩21E ${t.pctAbove21}%</div>
            </td>
            <td class="mono ${t.r1d >= 0 ? "text-emerald" : "text-crimson"}">${t.r1d >= 0 ? "+" : ""}${t.r1d}%</td>
            <td class="mono ${t.r5d >= 0 ? "text-emerald" : "text-crimson"}" style="font-weight:700;">${t.r5d >= 0 ? "+" : ""}${t.r5d}%</td>
            <td class="mono ${t.r1m >= 0 ? "text-emerald" : "text-crimson"}" style="font-weight:700;">${t.r1m >= 0 ? "+" : ""}${t.r1m}%</td>
            <td class="mono ${t.r3m >= 0 ? "text-emerald" : "text-crimson"}">${t.r3m >= 0 ? "+" : ""}${t.r3m}%</td>
            <td style="max-width:390px;">${tickerPills}</td>
          </tr>
        `;
      })
      .join("");

    const cardsHtml = visibleThemes
      .map((t) => {
        const isSel = t.id === selTheme.id;
        const val = Number(t[radar.themeMetric] || 0);
        const beats = val >= Number(mInfo.spyVal || 0);
        return `
          <div class="card" data-tcard="${t.id}" style="cursor:pointer;padding:14px 15px;border-color:${isSel ? "var(--border-strong)" : "var(--border)"};background:${isSel ? "var(--bg-card-hover)" : "var(--bg-card)"};transition:all 0.14s ease;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
              <span class="badge ${stageCls(t.stageCode)}">${t.stageLabel}</span>
              ${t.wlHits > 0 ? `<span class="badge b-luk">📡 ${t.wlHits} 隻今日入選</span>` : `<span class="mono text-muted" style="font-size:0.7rem;">${t.count} 隻成分股</span>`}
            </div>
            <div style="font-weight:900;font-size:0.95rem;margin-bottom:4px;">${t.name}</div>
            <div style="display:flex;gap:10px;align-items:baseline;margin:6px 0;flex-wrap:wrap;">
              <span class="mono ${val >= 0 ? "text-emerald" : "text-crimson"}" style="font-size:1.22rem;font-weight:900;">${val >= 0 ? "+" : ""}${val.toFixed(1)}%</span>
              <span class="mono" style="font-size:0.72rem;color:${beats ? "var(--emerald)" : "var(--text-muted)"};">${beats ? "✓ 跑贏 SPY" : "落後 SPY"}</span>
              <span class="mono text-muted" style="font-size:0.72rem;">企穩21E: <strong>${t.pctAbove21}%</strong></span>
            </div>
            <div style="font-size:0.73rem;color:var(--text-secondary);display:flex;gap:8px;flex-wrap:wrap;">
              <span>1D <strong class="mono ${t.r1d >= 0 ? "text-emerald" : "text-crimson"}">${t.r1d >= 0 ? "+" : ""}${t.r1d}%</strong></span>
              <span>5D <strong class="mono ${t.r5d >= 0 ? "text-emerald" : "text-crimson"}">${t.r5d >= 0 ? "+" : ""}${t.r5d}%</strong></span>
              <span>1M <strong class="mono ${t.r1m >= 0 ? "text-emerald" : "text-crimson"}">${t.r1m >= 0 ? "+" : ""}${t.r1m}%</strong></span>
              <span>3M <strong class="mono ${t.r3m >= 0 ? "text-emerald" : "text-crimson"}">${t.r3m >= 0 ? "+" : ""}${t.r3m}%</strong></span>
            </div>
            <div style="margin-top:7px;font-size:0.72rem;color:var(--cyan);">
              領頭羊：<strong class="mono">${(t.topLeaders || []).join(" · ")}</strong>
            </div>
          </div>
        `;
      })
      .join("");

    const membersRows = (selTheme.members || [])
      .map((m) => {
        const wlBtn = m.inWl
          ? `<button class="btn btn-primary btn-sm" data-goto-wl="${m.symbol}">📡 睇 K 線 (${STRAT_META[m.inWl]?.label || "入選"}) →</button>`
          : `<span style="font-size:0.77rem;color:var(--text-secondary);">${m.setupNote}</span>`;
        return `
          <tr>
            <td>
              <a href="https://www.tradingview.com/chart/?symbol=${encodeURIComponent(m.symbol)}" target="_blank" style="color:var(--text-primary);font-weight:900;text-decoration:none;" class="mono">${m.symbol} ↗</a>
              <div style="font-size:0.69rem;color:var(--text-muted);max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.name || ""}</div>
            </td>
            <td class="mono">$${m.close}</td>
            <td class="mono ${m.r1d >= 0 ? "text-emerald" : "text-crimson"}">${m.r1d >= 0 ? "+" : ""}${m.r1d}%</td>
            <td class="mono ${m.r5d >= 0 ? "text-emerald" : "text-crimson"}" style="font-weight:800;">${m.r5d >= 0 ? "+" : ""}${m.r5d}%</td>
            <td class="mono ${m.r1m >= 0 ? "text-emerald" : "text-crimson"}" style="font-weight:800;">${m.r1m >= 0 ? "+" : ""}${m.r1m}%</td>
            <td class="mono ${m.r3m >= 0 ? "text-emerald" : "text-crimson"}">${m.r3m >= 0 ? "+" : ""}${m.r3m}%</td>
            <td class="mono text-amber">${m.adr}%</td>
            <td class="mono text-cyan" style="font-weight:800;">${m.rs}</td>
            <td>
              <span class="ma-dots">
                <span class="ma-dot ${m.above9 ? "ok" : "bad"}">9E</span>
                <span class="ma-dot ${m.above21 ? "ok" : "bad"}">21E</span>
                <span class="ma-dot ${m.above50 ? "ok" : "bad"}">50E</span>
              </span>
            </td>
            <td>${wlBtn}</td>
          </tr>
        `;
      })
      .join("");

    el.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">熱炒板塊、子板塊 &amp; 概念雙向查詢工具（${DB.marketDate}）</h2>
          <p class="section-sub">輸入概念（如「儲存」「光通訊」「核電」）睇成分股，或輸入股票代號（如 <code>MU</code>、<code>ANET</code>）反查所屬概念與同業</p>
        </div>
        <div class="pill-group">
          <button class="filter-pill ${radar.themeMetric === "r1d" ? "active" : ""}" data-tm="r1d">1D</button>
          <button class="filter-pill ${radar.themeMetric === "r5d" ? "active" : ""}" data-tm="r5d">5D (1週)</button>
          <button class="filter-pill ${radar.themeMetric === "r1m" ? "active" : ""}" data-tm="r1m">1M</button>
          <button class="filter-pill ${radar.themeMetric === "r3m" ? "active" : ""}" data-tm="r3m">3M</button>
        </div>
      </div>

      <!-- Bidirectional Lookup Search Bar -->
      <div class="card" style="margin-bottom:16px;padding:13px 16px;">
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <input class="input-box" id="themeLookupInput" value="${radar.themeLookupQuery}" placeholder="雙向查詢：輸入概念名（儲存 / 光通訊 / 晶片 / 核電 / 金銀）或股票代號（MU / NVDA / PLTR）..." style="flex:1;min-width:260px;" />
          ${q ? `<button class="btn btn-ghost btn-sm" id="btnClearThemeLookup">清除搜尋</button>` : ""}
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button class="filter-pill" data-qchip="儲存">儲存</button>
            <button class="filter-pill" data-qchip="光通訊">光通訊</button>
            <button class="filter-pill" data-qchip="AI">AI</button>
            <button class="filter-pill" data-qchip="核電">核電</button>
            <button class="filter-pill" data-qchip="量子">量子</button>
            <button class="filter-pill" data-qchip="黃金">黃金</button>
          </div>
        </div>
      </div>

      ${reverseLookupHtml}

      <!-- Relative Rotation Graph (RRG — 板塊輪動圖 · 3-Trading-Day Trail) -->
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <h3 style="font-size:1rem;font-weight:800;">Relative Rotation Graph — 板塊輪動圖 (vs SPY · 過去 ${radar.rrgTrailDays} 個交易日軌跡)</h3>
            <p class="text-muted" style="font-size:0.76rem;">順時針輪動規律：<strong>Improving 轉強</strong> → <strong>Leading 領先</strong> → <strong>Weakening 轉弱</strong> → <strong>Lagging 落後</strong> · 點擊圖例或箭頭可單獨聚焦追蹤！</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <button class="filter-pill ${radar.rrgMode === "sectors" ? "active" : ""}" data-rrgm="sectors">19 大板塊 ETF</button>
            <button class="filter-pill ${radar.rrgMode === "themes" ? "active" : ""}" data-rrgm="themes">14 大熱炒概念</button>
            <button class="filter-pill ${radar.rrgTrailDays === 3 ? "active" : ""}" data-rrgd="3">3 日</button>
            <button class="filter-pill ${radar.rrgTrailDays === 5 ? "active" : ""}" data-rrgd="5">5 日</button>
            <button class="filter-pill ${radar.rrgAutoZoom ? "active" : ""}" id="btnToggleRrgZoom">${radar.rrgAutoZoom ? "自動聚焦" : "全景"}</button>
            ${radar.rrgHighlight ? `<button class="btn btn-ghost btn-sm" id="btnClearRrgHi">顯示全部</button>` : ""}
          </div>
        </div>

        <div id="rrgHoverInfo" style="font-size:0.76rem;color:var(--text-secondary);background:var(--bg-input);padding:7px 11px;border-radius:7px;border:1px solid var(--border);margin-bottom:10px;min-height:32px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <span>將滑鼠移至任何板塊箭頭，或點擊下方圖例單獨聚焦該板塊過去 ${radar.rrgTrailDays} 日移動方向。</span>
        </div>

        <div id="rrgChartSvg"></div>

        <!-- Clean Multi-Column Clickable Legend -->
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:5px 12px;margin-top:12px;padding-top:10px;border-top:1px solid var(--border);">
          ${((DB && DB.rrg ? (radar.rrgMode === "themes" ? DB.rrg.themes : DB.rrg.sectors) : []) || [])
            .map((it) => {
              const active = radar.rrgHighlight === it.symbol;
              return `
                <button data-rrgleg="${it.symbol}" style="display:flex;align-items:center;gap:7px;background:${active ? "rgba(255,255,255,0.09)" : "transparent"};border:none;border-radius:6px;padding:4px 6px;cursor:pointer;text-align:left;color:${active ? "#fff" : "var(--text-secondary)"};font-family:inherit;font-size:0.74rem;">
                  <span style="width:12px;height:3px;border-radius:2px;background:${it.color};flex-shrink:0;"></span>
                  <strong class="mono" style="color:var(--text-primary);">${it.symbol}</strong>
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${it.label}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>

      <!-- Complete Directory Lookup Table (All Sectors/Sub-Sectors/Concepts + Performance + All Stocks) -->
      <div class="card" style="margin-bottom:16px;padding:0;overflow:hidden;">
        <div style="padding:14px 18px 10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-bottom:1px solid var(--border);">
          <div>
            <h3 style="font-size:0.95rem;font-weight:800;">全部板塊 / 子板塊 / 概念一覽目錄（共 ${visibleThemes.length} 組 · 點擊任何一行展開詳細數據）</h3>
            <p class="text-muted" style="font-size:0.75rem;">綠色帶 ★ 代號 = 今日已入選 Watchlist；點擊任何美股代號可直接打開 TradingView</p>
          </div>
        </div>
        <div class="table-wrap" style="border:none;border-radius:0;">
          <table class="radar-table">
            <thead>
              <tr>
                <th>板塊 / 子板塊 / 概念</th>
                <th>1D</th>
                <th>5D</th>
                <th>1M</th>
                <th>3M</th>
                <th>成分美股（點擊直開 TradingView）</th>
              </tr>
            </thead>
            <tbody>
              ${directoryRowsHtml || `<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted);">找不到符合「${radar.themeLookupQuery}」嘅板塊或股票。</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Bar Chart comparing all 14 themes vs SPY -->
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h3 style="font-size:0.94rem;font-weight:800;">14 大板塊強弱視覺對比（${mInfo.label} · 綠色 = 跑贏 SPY）</h3>
          <span style="font-size:0.73rem;color:var(--text-muted);">點擊條狀圖切換下方成分股詳表</span>
        </div>
        <div id="themeBarChartSvg"></div>
      </div>

      <!-- Selected Theme Drill-Down Panel -->
      <div class="card" id="themeDrillPanel" style="margin-bottom:18px;border-color:var(--border-strong);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="badge ${stageCls(selTheme.stageCode)}">${selTheme.stageLabel}</span>
              <span class="badge b-muted">${selTheme.category}</span>
              <h3 style="font-size:1.18rem;font-weight:900;">${selTheme.name}</h3>
            </div>
            <p class="text-muted" style="font-size:0.83rem;margin-top:4px;">${selTheme.desc}</p>
          </div>
          <div style="display:flex;gap:12px;font-size:0.8rem;background:var(--bg-input);padding:8px 12px;border-radius:8px;border:1px solid var(--border);">
            <div>5D: <strong class="mono ${selTheme.r5d >= 0 ? "text-emerald" : "text-crimson"}">${selTheme.r5d >= 0 ? "+" : ""}${selTheme.r5d}%</strong></div>
            <div>1M: <strong class="mono ${selTheme.r1m >= 0 ? "text-emerald" : "text-crimson"}">${selTheme.r1m >= 0 ? "+" : ""}${selTheme.r1m}%</strong></div>
            <div>企穩 21E: <strong class="mono text-cyan">${selTheme.pctAbove21}%</strong></div>
            <div>企穩 50E: <strong class="mono text-amber">${selTheme.pctAbove50}%</strong></div>
          </div>
        </div>

        <div class="table-wrap" style="border:none;">
          <table class="radar-table">
            <thead>
              <tr>
                <th>股票 (按強弱排序)</th>
                <th>收市價</th>
                <th>1D</th>
                <th>5D</th>
                <th>1M</th>
                <th>3M</th>
                <th>ADR%</th>
                <th>RS</th>
                <th>均線排列</th>
                <th>實戰狀態 / 操作</th>
              </tr>
            </thead>
            <tbody>${membersRows}</tbody>
          </table>
        </div>
      </div>

      <!-- All 14 Theme Cards Grid -->
      <div class="section-header" style="margin-top:6px;">
        <div>
          <h3 class="section-title">🗂️ 全部 14 個板塊與熱門概念卡片（點擊切換上方詳表）</h3>
        </div>
      </div>
      <div class="grid-3" style="margin-bottom:20px;">${cardsHtml}</div>

      <!-- Beginner Guide: How to Discover Hot Themes & Leaders Yourself -->
      <div class="card">
        <h3 class="card-title">新手 4 步發掘下一個熱炒板塊同領頭羊</h3>
        <div class="grid-2" style="margin-top:10px;">
          <div style="background:var(--bg-input);padding:13px;border-radius:8px;border:1px solid var(--border);">
            <strong style="color:var(--text-primary);">第 1 步：睇「族群聚集效應 (Theme Clustering)」</strong>
            <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:5px;">
              一隻股自己升可能只係單一消息；但如果今日「近 5 日 / 近 1 個月」排行榜入面，成個 <strong>儲存 (MU/WDC/STX/SNDK)</strong> 或者 <strong>光通訊 (COHR/LITE/GLW/ANET)</strong> 超過 60% 股票企穩 21 EMA 兼跑贏 SPY，就代表<strong>大機構正集體將資金搬入呢個主題</strong>！
            </p>
          </div>
          <div style="background:var(--bg-input);padding:13px;border-radius:8px;border:1px solid var(--border);">
            <strong style="color:var(--text-primary);">第 2 步：睇「大跌市抗跌測試 (Red-Day Relative Strength)」</strong>
            <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:5px;">
              發掘下一波大牛板塊嘅最強秘技：<strong>揀一日 SPY / QQQ 跌超過 1% 嘅時候</strong>，打開呢頁按「今日 1D」！邊個板塊喺大市大跌時竟然微升或只跌 0.2%，大盤一止跌佢通常就係衝得最急嘅龍頭！
            </p>
          </div>
          <div style="background:var(--bg-input);padding:13px;border-radius:8px;border:1px solid var(--border);">
            <strong style="color:var(--text-primary);">第 3 步：只買主題頭 1–2 名「真龍頭」，絕唔買落後平股</strong>
            <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:5px;">
              點擊強勢板塊後，上面張表已經幫你按 <strong>RS 強弱由高至低排好</strong>。新手最常犯錯係見龍頭升得多就去買同板塊排尾嘅「平價落後股」——記住 Martin 心法：<strong>買最先企穩 9/21 EMA、RS 最高、ADR ≥ 5% 嘅前 2 名</strong>，等佢回調踩正 9/21 EMA 先出手！
            </p>
          </div>
          <div style="background:var(--bg-input);padding:13px;border-radius:8px;border:1px solid var(--border);">
            <strong style="color:var(--text-primary);">第 4 步：見到新聞有新熱炒概念？30 秒加入你嘅雷達！</strong>
            <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:5px;">
              如果未來市場出現全新炒作概念（例如某類新藥、新太空基建、或某類硬件），只要用記事本打開資料夾內嘅 <code>themes.json</code>，加多一組概念名稱同 5–10 隻代表股，再雙擊 <code>UPDATE_WATCHLIST.bat</code>，系統就會每日自動幫你追蹤呢個新板塊！
            </p>
          </div>
        </div>
      </div>
    `;

    // Render RRG Chart
    const rrgItems = (DB && DB.rrg) ? (radar.rrgMode === "themes" ? DB.rrg.themes : DB.rrg.sectors) : [];
    window.RadarCharts.renderRRGChart(
      rrgItems,
      {
        trailDays: radar.rrgTrailDays,
        autoZoom: radar.rrgAutoZoom,
        highlightSym: radar.rrgHighlight,
        onSelect: (sym) => {
          radar.rrgHighlight = radar.rrgHighlight === sym ? null : sym;
          if (radar.rrgMode === "themes") {
            const matchTheme = (rrgItems || []).find((x) => x.symbol === sym);
            if (matchTheme && matchTheme.id) radar.selectedThemeId = matchTheme.id;
          }
          renderThemes();
        }
      },
      "rrgChartSvg",
      "rrgHoverInfo"
    );

    el.querySelectorAll("[data-rrgm]").forEach((b) => b.addEventListener("click", () => {
      radar.rrgMode = b.dataset.rrgm;
      radar.rrgHighlight = null;
      renderThemes();
    }));
    el.querySelectorAll("[data-rrgd]").forEach((b) => b.addEventListener("click", () => {
      radar.rrgTrailDays = parseInt(b.dataset.rrgd, 10);
      renderThemes();
    }));
    el.querySelectorAll("[data-rrgleg]").forEach((b) => b.addEventListener("click", () => {
      const sym = b.dataset.rrgleg;
      radar.rrgHighlight = radar.rrgHighlight === sym ? null : sym;
      if (radar.rrgMode === "themes") {
        const matchTheme = (rrgItems || []).find((x) => x.symbol === sym);
        if (matchTheme && matchTheme.id) radar.selectedThemeId = matchTheme.id;
      }
      renderThemes();
    }));
    const zoomBtn = document.getElementById("btnToggleRrgZoom");
    if (zoomBtn) zoomBtn.addEventListener("click", () => { radar.rrgAutoZoom = !radar.rrgAutoZoom; renderThemes(); });
    const clrRrgBtn = document.getElementById("btnClearRrgHi");
    if (clrRrgBtn) clrRrgBtn.addEventListener("click", () => { radar.rrgHighlight = null; renderThemes(); });

    window.RadarCharts.renderThemeBarChart(sortedThemes, radar.themeMetric, mInfo.spyVal, "themeBarChartSvg", (tid) => {
      radar.selectedThemeId = tid;
      renderThemes();
      document.getElementById("themeDrillPanel")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    const lookupInp = document.getElementById("themeLookupInput");
    if (lookupInp) {
      lookupInp.addEventListener("input", () => {
        radar.themeLookupQuery = lookupInp.value;
        renderThemes();
        const inp2 = document.getElementById("themeLookupInput");
        if (inp2) { inp2.focus(); inp2.setSelectionRange(inp2.value.length, inp2.value.length); }
      });
    }

    const clrBtn = document.getElementById("btnClearThemeLookup");
    if (clrBtn) {
      clrBtn.addEventListener("click", () => {
        radar.themeLookupQuery = "";
        renderThemes();
      });
    }

    el.querySelectorAll("[data-qchip]").forEach((btn) => {
      btn.addEventListener("click", () => {
        radar.themeLookupQuery = btn.dataset.qchip;
        renderThemes();
      });
    });

    el.querySelectorAll("[data-tm]").forEach((b) => b.addEventListener("click", () => {
      radar.themeMetric = b.dataset.tm;
      renderThemes();
    }));

    el.querySelectorAll("[data-tcard]").forEach((card) => card.addEventListener("click", (e) => {
      if (e.target && e.target.tagName === "A") return;
      radar.selectedThemeId = card.dataset.tcard;
      renderThemes();
      document.getElementById("themeDrillPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }));

    el.querySelectorAll("[data-goto-wl]").forEach((btn) => btn.addEventListener("click", () => {
      radar.stratFilter = "ALL";
      radar.diffFilter = "ALL";
      radar.search = "";
      radar.selectedSymbol = btn.dataset.gotoWl;
      switchTab("watchlist");
    }));
  }

  /* VIEW 2: Forward Performance Tracker */
  function renderPerformance() {
    const el = document.getElementById("view-performance");
    const allHist = (DB && DB.history) ? DB.history : [];
    const triggered = allHist.filter((h) => h.triggered);
    const winners = triggered.filter((h) => h.rMultiple > 0);
    const totalR = triggered.reduce((acc, h) => acc + Number(h.rMultiple || 0), 0);
    const avgR = triggered.length ? totalR / triggered.length : 0;
    const winRate = triggered.length ? (winners.length / triggered.length) * 100 : 0;
    const avgMfe = triggered.length ? triggered.reduce((acc, h) => acc + Number(h.mfePct || 0), 0) / triggered.length : 0;
    const best = triggered.length ? [...triggered].sort((a, b) => b.maxR - a.maxR)[0] : null;

    const stratCards = ["LUK_PULLBACK", "QULLA_BREAKOUT", "EP_RADAR", "LUK_SHORT_50EMA"]
      .map((code) => {
        const subAll = allHist.filter((h) => h.strategy === code);
        const subTrig = subAll.filter((h) => h.triggered);
        const subR = subTrig.reduce((s, x) => s + Number(x.rMultiple || 0), 0);
        const subWr = subTrig.length ? (subTrig.filter((x) => x.rMultiple > 0).length / subTrig.length) * 100 : 0;
        const subBest = subTrig.length ? Math.max(...subTrig.map((x) => x.maxR)) : 0;
        return `
          <div class="card" style="padding:13px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
              ${stratBadge(code)}
              <span class="mono text-muted" style="font-size:0.72rem;">${subTrig.length} 觸發 / ${subAll.length}</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <div class="mono ${subR >= 0 ? "text-emerald" : "text-crimson"}" style="font-size:1.3rem;font-weight:900;">${subR >= 0 ? "+" : ""}${subR.toFixed(2)}R</div>
              <div style="font-size:0.75rem;color:var(--text-secondary);">勝率 <strong class="mono">${subWr.toFixed(0)}%</strong> · 最高 <strong class="mono text-amber">+${subBest.toFixed(1)}R</strong></div>
            </div>
          </div>
        `;
      })
      .join("");

    const filtered = allHist.filter((h) => {
      if (radar.perfStrat !== "ALL" && h.strategy !== radar.perfStrat) return false;
      if (radar.perfStatus !== "ALL" && h.status !== radar.perfStatus) return false;
      if (radar.perfSearch && !h.symbol.toLowerCase().includes(radar.perfSearch.toLowerCase())) return false;
      return true;
    });

    el.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">📈 Watchlist 歷史策略表現追蹤 (Performance Tracker)</h2>
          <p class="section-sub">真實記錄每日入選股後續表現：觸發進場 → -1R 硬止損 → +3R 移保本 → 收盤跌破 9 EMA 追蹤出場</p>
        </div>
      </div>

      <div class="grid-5" style="margin-bottom:15px;">
        <div class="kpi-card">
          <div class="kpi-label">累計總 R 倍數</div>
          <div class="kpi-val ${totalR >= 0 ? "text-emerald" : "text-crimson"}">${totalR >= 0 ? "+" : ""}${totalR.toFixed(2)}R</div>
          <div class="kpi-sub">觸發 ${triggered.length} 筆 / 總追蹤 ${allHist.length} 筆</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">每筆平均期望值</div>
          <div class="kpi-val ${avgR >= 0 ? "text-cyan" : "text-crimson"}">${avgR >= 0 ? "+" : ""}${avgR.toFixed(2)}R</div>
          <div class="kpi-sub">長期正值即具備統計優勢</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">觸發勝率 (Win Rate)</div>
          <div class="kpi-val text-violet">${winRate.toFixed(1)}%</div>
          <div class="kpi-sub">低勝率靠大 R 倍數制勝</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">平均最大浮盈 (MFE)</div>
          <div class="kpi-val text-emerald">+${avgMfe.toFixed(1)}%</div>
          <div class="kpi-sub">進場後最高曾達平均升幅</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">最強大贏家</div>
          <div class="kpi-val text-amber">${best ? `${best.symbol} +${best.maxR}R` : "--"}</div>
          <div class="kpi-sub">${best ? `${best.pickDate} · MFE +${best.mfePct}%` : ""}</div>
        </div>
      </div>

      <div class="card" style="margin-bottom:15px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h3 style="font-size:0.95rem;font-weight:800;">累計 R 倍數資金曲線（真實 Walk-Forward）</h3>
          <span style="font-size:0.72rem;color:var(--text-muted);">金色圓點 = 跑出 ≥ +3R 嘅超級贏家</span>
        </div>
        <div id="perfEquitySvg"></div>
      </div>

      <div class="grid-4" style="margin-bottom:16px;">${stratCards}</div>

      <div class="filter-bar">
        <div class="pill-group">
          <button class="filter-pill ${radar.perfStrat === "ALL" ? "active" : ""}" data-ps="ALL">全部策略</button>
          <button class="filter-pill ${radar.perfStrat === "LUK_PULLBACK" ? "active" : ""}" data-ps="LUK_PULLBACK">Martin Luk 回調</button>
          <button class="filter-pill ${radar.perfStrat === "QULLA_BREAKOUT" ? "active" : ""}" data-ps="QULLA_BREAKOUT">Qullamaggie 突破</button>
          <button class="filter-pill ${radar.perfStrat === "EP_RADAR" ? "active" : ""}" data-ps="EP_RADAR">EP 跳空</button>
          <button class="filter-pill ${radar.perfStrat === "LUK_SHORT_50EMA" ? "active" : ""}" data-ps="LUK_SHORT_50EMA">50 EMA 做空</button>
        </div>
        <div class="controls-right">
          <select class="input-box" id="perfStatusSel">
            <option value="ALL" ${radar.perfStatus === "ALL" ? "selected" : ""}>狀態：全部 (${allHist.length})</option>
            <option value="RUNNER" ${radar.perfStatus === "RUNNER" ? "selected" : ""}>🔥 RUNNER (+3R+)</option>
            <option value="ACTIVE" ${radar.perfStatus === "ACTIVE" ? "selected" : ""}>🟢 ACTIVE 持倉中</option>
            <option value="CLOSED_TRAIL" ${radar.perfStatus === "CLOSED_TRAIL" ? "selected" : ""}>✅ 9EMA 止盈平倉</option>
            <option value="STOPPED" ${radar.perfStatus === "STOPPED" ? "selected" : ""}>🔴 STOPPED 止損</option>
            <option value="WATCHING" ${radar.perfStatus === "WATCHING" ? "selected" : ""}>👀 WATCHING 等觸發</option>
            <option value="EXPIRED" ${radar.perfStatus === "EXPIRED" ? "selected" : ""}>⌛ EXPIRED 未觸發</option>
          </select>
          <input class="input-box" id="perfSearch" placeholder="搜尋股票..." value="${radar.perfSearch}" style="width:130px;" />
        </div>
      </div>

      <div class="table-wrap">
        <table class="radar-table">
          <thead>
            <tr>
              <th>入選日期</th>
              <th>股票</th>
              <th>策略</th>
              <th>進場 / 止損</th>
              <th>現價</th>
              <th>狀態</th>
              <th>回報 %</th>
              <th>淨 R 值</th>
              <th>最高 MFE (Max R)</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map(
                (h) => `
              <tr>
                <td class="mono text-muted">${h.pickDate}</td>
                <td><a href="https://www.tradingview.com/chart/?symbol=${encodeURIComponent(h.symbol)}" target="_blank" style="color:var(--text-primary);font-weight:800;text-decoration:none;" class="mono">${h.symbol} ↗</a></td>
                <td>${stratBadge(h.strategy)}</td>
                <td class="mono" style="font-size:0.76rem;"><span class="text-emerald">$${h.entry}</span> / <span class="text-crimson">$${h.stop}</span> <span class="text-muted">(${h.stopPct}%)</span></td>
                <td class="mono">$${h.curPrice}</td>
                <td>${statusBadge(h.status)}</td>
                <td class="mono ${h.returnPct >= 0 ? "text-emerald" : "text-crimson"}" style="font-weight:700;">${fmtSign(h.returnPct, "%")}</td>
                <td class="mono ${h.rMultiple > 0 ? "text-emerald" : h.rMultiple < 0 ? "text-crimson" : "text-muted"}" style="font-weight:900;">${h.triggered ? fmtSign(h.rMultiple, "R") : "--"}</td>
                <td class="mono">${h.triggered ? `<span class="text-amber">+${h.mfePct}% (+${h.maxR}R)</span>` : `<span class="text-muted">--</span>`}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    window.RadarCharts.renderEquityCurve(triggered, "perfEquitySvg");
    el.querySelectorAll("[data-ps]").forEach((b) => b.addEventListener("click", () => { radar.perfStrat = b.dataset.ps; renderPerformance(); }));
    document.getElementById("perfStatusSel").addEventListener("change", (e) => { radar.perfStatus = e.target.value; renderPerformance(); });
    const ps = document.getElementById("perfSearch");
    ps.addEventListener("input", () => {
      radar.perfSearch = ps.value;
      renderPerformance();
      const ps2 = document.getElementById("perfSearch");
      if (ps2) { ps2.focus(); ps2.setSelectionRange(ps2.value.length, ps2.value.length); }
    });
  }

  /* VIEW 3: Personal Trade Journal */
  function renderJournal() {
    const el = document.getElementById("view-journal");
    const list = radar.journal;
    const todayDate = DB ? DB.marketDate : new Date().toISOString().slice(0, 10);

    el.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">📝 我的個人實戰交易日誌</h2>
          <p class="section-sub">喺「今日 Watchlist」一鍵加入心水股，或手動記錄進出點與覆盤心得（自動儲存於本地瀏覽器）</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="btnExportJournal">匯出 JSON 備份</button>
      </div>

      <div class="card" style="margin-bottom:15px;">
        <h3 style="font-size:0.93rem;margin-bottom:9px;">手動新增實戰紀錄</h3>
        <div class="grid-5" style="gap:9px;">
          <input class="input-box" id="jSym" placeholder="代號 (例 NVDA)" />
          <select class="input-box" id="jStrat">
            <option value="LUK_PULLBACK">Martin Luk 回調</option>
            <option value="QULLA_BREAKOUT">Qullamaggie 突破</option>
            <option value="EP_RADAR">EP 跳空</option>
            <option value="LUK_SHORT_50EMA">50 EMA 做空</option>
          </select>
          <input class="input-box mono" id="jEntry" type="number" step="0.01" placeholder="進場價 $" />
          <input class="input-box mono" id="jStop" type="number" step="0.01" placeholder="止損價 $" />
          <button class="btn btn-primary" id="btnSaveManual">+ 新增紀錄</button>
        </div>
      </div>

      <div class="table-wrap">
        <table class="radar-table">
          <thead>
            <tr>
              <th>日期</th>
              <th>股票</th>
              <th>策略</th>
              <th>進場 / 止損</th>
              <th>出場價</th>
              <th>實際 R 值</th>
              <th>覆盤筆記</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            ${
              list.length === 0
                ? `<tr><td colspan="8" style="text-align:center;padding:34px;color:var(--text-muted);">未有實戰紀錄！去「今日 Watchlist」撳「+ 加入筆記」開始記錄啦。</td></tr>`
                : list
                    .map((j) => {
                      let rStr = "--", rCls = "text-muted";
                      if (j.exit && j.entry && j.stop) {
                        const diff = Math.abs(j.entry - j.stop);
                        if (diff > 0) {
                          const sign = j.side === "SHORT" ? -1 : 1;
                          const rv = (sign * (parseFloat(j.exit) - parseFloat(j.entry))) / diff;
                          rStr = fmtSign(rv, "R");
                          rCls = rv >= 0 ? "text-emerald" : "text-crimson";
                        }
                      }
                      return `
                        <tr>
                          <td class="mono text-muted">${j.date}</td>
                          <td class="mono" style="font-weight:800;">${j.symbol}</td>
                          <td>${stratBadge(j.strategy)}</td>
                          <td class="mono">$${j.entry} / <span class="text-crimson">$${j.stop}</span></td>
                          <td><input class="input-box mono" style="width:88px;padding:4px 7px;" data-jexit="${j.id}" value="${j.exit || ""}" placeholder="平倉價" /></td>
                          <td class="mono ${rCls}" style="font-weight:900;">${rStr}</td>
                          <td><input class="input-box" style="width:100%;min-width:190px;padding:4px 7px;" data-jnote="${j.id}" value="${(j.notes || "").replace(/"/g, "&quot;")}" /></td>
                          <td><button class="btn btn-ghost btn-sm" data-jdel="${j.id}">刪除</button></td>
                        </tr>
                      `;
                    })
                    .join("")
            }
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("btnSaveManual").addEventListener("click", () => {
      const sym = document.getElementById("jSym").value.trim().toUpperCase();
      const strat = document.getElementById("jStrat").value;
      const entry = parseFloat(document.getElementById("jEntry").value);
      const stop = parseFloat(document.getElementById("jStop").value);
      if (!sym || !entry || !stop) { alert("請填寫代號、進場價及止損價！"); return; }
      radar.journal.unshift({ id: `${Date.now()}`, date: todayDate, symbol: sym, strategy: strat, side: strat === "LUK_SHORT_50EMA" ? "SHORT" : "LONG", entry, stop, exit: "", notes: "" });
      saveJson(JOURNAL_KEY, radar.journal);
      updateSidebarStats();
      renderJournal();
    });

    el.querySelectorAll("[data-jexit]").forEach((inp) => inp.addEventListener("change", () => {
      const it = radar.journal.find((x) => x.id === inp.dataset.jexit);
      if (it) { it.exit = inp.value; saveJson(JOURNAL_KEY, radar.journal); renderJournal(); }
    }));
    el.querySelectorAll("[data-jnote]").forEach((inp) => inp.addEventListener("change", () => {
      const it = radar.journal.find((x) => x.id === inp.dataset.jnote);
      if (it) { it.notes = inp.value; saveJson(JOURNAL_KEY, radar.journal); }
    }));
    el.querySelectorAll("[data-jdel]").forEach((btn) => btn.addEventListener("click", () => {
      radar.journal = radar.journal.filter((x) => x.id !== btn.dataset.jdel);
      saveJson(JOURNAL_KEY, radar.journal);
      updateSidebarStats();
      renderJournal();
    }));
    document.getElementById("btnExportJournal").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(radar.journal, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `my-trading-journal-${todayDate}.json`;
      a.click();
    });
  }

  /* VIEW 4: GitHub Pages (5G Phone Access) & Daily 6PM EST Cloud Automation */
  function renderAutomation() {
    const el = document.getElementById("view-automation");
    const uCount = DB ? DB.universeCount : 200;
    el.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">手機 5G 隨時開（免費 GitHub Pages）&amp; 每日雲端自動更新</h2>
          <p class="section-sub">已經幫你寫好 GitHub Actions 自動排程檔案（<code>.github/workflows/daily-screener.yml</code>），放上 GitHub 後唔使開電腦都會每日 6:00 PM EST 自動更新！</p>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 class="card-title"><span class="badge badge-emerald">推薦 · 出街 5G</span> 3 分鐘免費部署到 GitHub Pages</h3>
          <ol style="font-size:0.83rem;color:var(--text-secondary);padding-left:18px;display:flex;flex-direction:column;gap:7px;margin-top:8px;">
            <li>去 <strong>github.com</strong> 登入（免費註冊一個帳號），按右上角 <strong>+ → New repository</strong>。</li>
            <li>Repository name 填 <code>martin-luk-trading-hub</code>，揀 <strong>Public</strong>（免費 GitHub Pages 需要 Public），按 <strong>Create repository</strong>。</li>
            <li>進入新 Repo 後，按 <strong>uploading an existing file</strong>，將整個 <code>martin-luk-trading-hub</code> 資料夾內所有檔案及子資料夾（包含 <code>.github</code>、<code>css</code>、<code>js</code>、<code>data</code>）拖拉上傳，按 <strong>Commit changes</strong>。</li>
            <li>去 Repo 上方 <strong>Settings → Pages</strong>：Source 揀 <code>Deploy from a branch</code>，Branch 揀 <code>main</code> + <code>/ (root)</code> → 按 <strong>Save</strong>。</li>
            <li>等約 1 分鐘，頁面頂部就會出現你嘅專屬手機網址：<code>https://你的帳號.github.io/martin-luk-trading-hub/</code>！用 iPhone Safari 按「分享 → 加入主畫面」即變原生 App！</li>
          </ol>
        </div>

        <div class="card">
          <h3 class="card-title"><span class="badge badge-cyan">免開電腦</span> 每日 6:00 PM EST 雲端自動更新設定</h3>
          <p class="text-muted" style="font-size:0.83rem;margin-bottom:8px;">資料夾入面已經內置咗 GitHub Actions 雲端自動化設定，上傳後只需做一步：</p>
          <ol style="font-size:0.83rem;color:var(--text-secondary);padding-left:18px;display:flex;flex-direction:column;gap:7px;">
            <li>去 GitHub Repo 上方 <strong>Settings → Actions → General</strong>。</li>
            <li>拉落底搵到 <strong>Workflow permissions</strong>，揀 <strong>Read and write permissions</strong> → 按 <strong>Save</strong>。</li>
            <li>完成！以後<strong>逢星期一至五美東時間 6:00 PM</strong>，GitHub 免費伺服器會自動跑 <code>run-daily-screener.ps1</code> 更新 Watchlist、Removed 名單、14 大板塊同績效追蹤，你用手機打開網址即刻見到最新數據！</li>
            <li>你亦可以隨時喺手機打開 GitHub <strong>Actions → Daily Watchlist Screener → Run workflow</strong> 即時手動跑一次！</li>
          </ol>
        </div>

        <div class="card">
          <h3 class="card-title">屋企 Wi-Fi 臨時用手機開（免上傳）</h3>
          <p class="text-muted" style="font-size:0.83rem;">右鍵以系統管理員身分執行以下檔案，同一個 Wi-Fi 下手機輸入顯示嘅 IP 網址即可瀏覽：</p>
          <div class="code-block">c:\\Users\\us1an\\Documents\\AI\\Antigravity\\martin-luk-trading-hub\\START_PHONE_SERVER.bat</div>
        </div>

        <div class="card">
          <h3 class="card-title">本機手動更新 &amp; 自訂股票池 (${uCount} 隻)</h3>
          <p class="text-muted" style="font-size:0.83rem;">想喺電腦即刻手動更新，雙擊：</p>
          <div class="code-block">c:\\Users\\us1an\\Documents\\AI\\Antigravity\\martin-luk-trading-hub\\UPDATE_WATCHLIST.bat</div>
          <p class="text-muted" style="font-size:0.81rem;margin-top:6px;">編輯 <code>tickers.txt</code> 加減股票；編輯 <code>themes.json</code> 加減熱炒板塊。</p>
        </div>
      </div>
    `;
  }

  /* =========================================================
     ACADEMY SECTION (6 VIEWS)
     ========================================================= */

  /* VIEW 5: Overview */
  function renderOverview() {
    const el = document.getElementById("view-overview");
    el.innerHTML = `
      <div class="hero-banner">
        <span class="hero-eyebrow">🏆 US Investing Championship 2025 冠軍策略深度拆解</span>
        <h2 class="hero-title">Martin Luk × Qullamaggie 動能回調系統：由零到實戰圖解課程</h2>
        <p class="hero-desc">
          整合自香港冠軍交易員 <strong>Martin Luk (@martinlukkt)</strong> 直播與 TraderLion 專訪，配合 <strong>Kristjan Qullamaggie</strong> 突破及 EP 框架。
          學會 8 大單元後，直接切換左側 <strong>「📡 今日 Watchlist」</strong> 用真實美股實戰演練！
        </p>
        <div class="hero-actions">
          <button class="btn btn-primary" data-jump="lessons">🌱 完全新手：由單元 00 開始 →</button>
          <button class="btn btn-secondary" data-jump="watchlist">直入今日 Watchlist 實戰 📡</button>
          <button class="btn btn-ghost" data-jump="automation">📱 點樣用手機開網站？</button>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:18px;">
        <div class="stat-card">
          <span class="stat-label">2025 USIC 股票組冠軍</span>
          <span class="stat-value text-emerald">+969.8%</span>
          <span class="stat-note">打破歷史紀錄，2026 年續創數千%回報</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">核心進場形態佔比</span>
          <span class="stat-value text-cyan">&gt; 80%</span>
          <span class="stat-note">強勢趨勢回調（9/21 EMA + AVWAP 共振）</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">極窄止損 & 不對稱盈虧比</span>
          <span class="stat-value text-amber">1.2%–2%</span>
          <span class="stat-note">勝率僅 ~22%，靠 5R–54R 大贏家致勝</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">進化後單筆風控上限</span>
          <span class="stat-value text-violet">0.3%–1%</span>
          <span class="stat-note">嚴控紙割傷，連輸 10 次依然元氣無損</span>
        </div>
      </div>

      ${window.MartinCharts.renderAsymmetryDiagram()}

      <div class="grid-2" style="margin-top:18px;">
        <div class="card">
          <h4 class="card-title"><span class="badge badge-cyan">支柱 1</span> 5 層自上而下選股（已自動化！）</h4>
          <p class="text-muted" style="font-size:0.86rem;">大盤 QQQ/IWM → 熱門題材 → ADR ≥ 5% + 高流動性 → RS Top 10% → 每日自動生成 Watchlist 供你人工精選 3–5 隻焦點股。</p>
        </div>
        <div class="card">
          <h4 class="card-title"><span class="badge badge-emerald">支柱 2</span> 買回調 + 日內 1m/5m 精準扣扳機</h4>
          <p class="text-muted" style="font-size:0.86rem;">等領袖股縮量回踩 9/21 EMA + 高點 AVWAP，開市用 Opening Flush & Reclaim / 5m ORH 切入，壓縮止損至 1%–2%。</p>
        </div>
        <div class="card">
          <h4 class="card-title"><span class="badge badge-violet">支柱 3</span> Finance the Stop + 9 EMA 騎大浪</h4>
          <p class="text-muted" style="font-size:0.86rem;">達 +3R–+5R 只減倉 10%–15% 收回初始風險；9 EMA 上穿成本移止損至保本；保留 85%+ 核心倉位沿 9 EMA 騎完全程！</p>
        </div>
        <div class="card">
          <h4 class="card-title"><span class="badge badge-crimson">支柱 4</span> 熊市雙向武器 & 回撤防禦</h4>
          <p class="text-muted" style="font-size:0.86rem;">絕不猜頂做空！等泡沫股放量跌破 50 EMA 後首個弱反彈先做空；遇到連損立即減半風險並放慢加倉節奏。</p>
        </div>
      </div>
    `;
    el.querySelectorAll("[data-jump]").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.jump)));
  }

  /* VIEW 6: 8 Core Lessons */
  function renderLessons() {
    const el = document.getElementById("view-lessons");
    const modules = window.MartinData.modules;
    const mod = modules.find((m) => m.id === academy.activeModuleId) || modules[0];
    const modIdx = modules.findIndex((m) => m.id === mod.id);
    const isDone = academy.completedModules.includes(mod.id);

    const chartHtml = mod.chartKey && window.MartinCharts[mod.chartKey] ? window.MartinCharts[mod.chartKey]() : "";
    const extraChartHtml = mod.id === "m5" ? window.MartinCharts.renderEpisodicPivotChart() : "";

    const sidebarHtml = modules
      .map((m) => {
        const done = academy.completedModules.includes(m.id);
        return `
          <button class="module-btn ${m.id === mod.id ? "active" : ""} ${done ? "done" : ""}" data-mod="${m.id}">
            <span class="module-num">${done ? "✓" : m.num}</span>
            <div class="module-meta">
              <strong>${m.shortTitle}</strong>
              <span>${m.duration} · ${done ? "已完成" : "待學習"}</span>
            </div>
          </button>
        `;
      })
      .join("");

    const calloutClass = mod.callout.type === "warn" ? "callout-warn" : mod.callout.type === "quote" ? "callout-quote" : "callout-tip";

    el.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">10 大圖解核心單元（單元 00 完全新手起跑 → 單元 09 最新 2026.12 專訪）</h2>
          <p class="section-sub">建議從「單元 00 完全新手起跑線」開始，每天讀 15 分鐘，系統自動記住進度</p>
        </div>
      </div>

      <div class="lessons-layout">
        <div class="module-list">${sidebarHtml}</div>
        <article class="lesson-reader">
          <div class="lesson-header">
            <div>
              <span class="badge badge-cyan">單元 ${mod.num} · 約 ${mod.duration}</span>
              ${isDone ? `<span class="badge badge-emerald" style="margin-left:6px;">✓ 已完成</span>` : ""}
              <h2 class="lesson-title">${mod.shortTitle}：${mod.subtitle}</h2>
            </div>
            <button class="btn ${isDone ? "btn-emerald" : "btn-primary"} btn-sm" id="btnToggleComplete">
              ${isDone ? "✓ 已完成（再按取消）" : "標記完成 ✓"}
            </button>
          </div>
          <p style="font-size:0.93rem;margin-bottom:14px;">${mod.intro}</p>
          ${chartHtml}
          ${mod.sections
            .map(
              (s) => `
            <div class="lesson-block">
              <h3>${s.heading}</h3>
              <p>${s.body}</p>
              <ul class="rule-list">${s.rules.map((r) => `<li>${r}</li>`).join("")}</ul>
            </div>
          `
            )
            .join("")}
          ${extraChartHtml}
          <div class="callout ${calloutClass}"><strong>💡 ${mod.callout.title}：</strong><br/>${mod.callout.text}</div>
          <div class="card" style="background:var(--bg-input);border-color:var(--border-strong);margin-top:14px;">
            <strong class="text-emerald">📝 本單元實戰功課：</strong>
            <p style="font-size:0.85rem;color:var(--text-secondary);margin-top:5px;">${mod.homework}</p>
          </div>
          <div class="lesson-footer">
            <button class="btn btn-ghost" id="btnPrevMod" ${modIdx === 0 ? "disabled" : ""}>← 上一單元</button>
            <button class="btn btn-secondary" data-jump-tab="watchlist">去今日 Watchlist 對照實戰 📡</button>
            ${
              modIdx < modules.length - 1
                ? `<button class="btn btn-primary" id="btnNextMod">完成並進入單元 ${modules[modIdx + 1].num} →</button>`
                : `<button class="btn btn-primary" id="btnGoQuiz">全部讀完！去做睇圖測驗 →</button>`
            }
          </div>
        </article>
      </div>
    `;

    el.querySelectorAll("[data-mod]").forEach((b) => b.addEventListener("click", () => { academy.activeModuleId = b.dataset.mod; saveAcademy(); renderLessons(); window.scrollTo({ top: 0, behavior: "smooth" }); }));
    document.getElementById("btnToggleComplete").addEventListener("click", () => {
      academy.completedModules = academy.completedModules.includes(mod.id)
        ? academy.completedModules.filter((id) => id !== mod.id)
        : [...academy.completedModules, mod.id];
      saveAcademy();
      renderLessons();
    });
    const prevBtn = document.getElementById("btnPrevMod");
    if (prevBtn && modIdx > 0) prevBtn.addEventListener("click", () => { academy.activeModuleId = modules[modIdx - 1].id; saveAcademy(); renderLessons(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    const nextBtn = document.getElementById("btnNextMod");
    if (nextBtn) nextBtn.addEventListener("click", () => {
      if (!academy.completedModules.includes(mod.id)) academy.completedModules.push(mod.id);
      academy.activeModuleId = modules[modIdx + 1].id;
      saveAcademy();
      renderLessons();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    const qBtn = document.getElementById("btnGoQuiz");
    if (qBtn) qBtn.addEventListener("click", () => {
      if (!academy.completedModules.includes(mod.id)) { academy.completedModules.push(mod.id); saveAcademy(); }
      switchTab("quiz");
    });
    el.querySelectorAll("[data-jump-tab]").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.jumpTab)));
  }

  /* VIEW 7: 5 Pattern Atlas */
  function renderAtlas() {
    const el = document.getElementById("view-atlas");
    const items = window.MartinData.atlas;
    const active = items.find((a) => a.id === academy.activeAtlasId) || items[0];

    el.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">◫ 5 大實戰形態圖鑑與進出場字典</h2>
          <p class="section-sub">睇完今日 Watchlist 唔肯定點落單？即時對照標準圖！</p>
        </div>
      </div>

      <div class="pill-tabs">
        ${items.map((a) => `<button class="pill-tab ${a.id === active.id ? "active" : ""}" data-atlas="${a.id}">${a.name}</button>`).join("")}
      </div>

      <div class="card">
        <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-bottom:8px;">
          <span class="badge ${active.badgeClass}">${active.badge}</span>
          <h3 style="font-size:1.12rem;font-weight:900;">${active.name}</h3>
        </div>
        ${window.MartinCharts[active.chartKey]()}
        <div class="grid-2" style="margin-top:14px;">
          <div style="background:var(--bg-input);padding:13px;border-radius:10px;border:1px solid var(--border);"><strong class="text-cyan">① 背景條件</strong><p style="font-size:0.84rem;color:var(--text-secondary);margin-top:4px;">${active.when}</p></div>
          <div style="background:var(--bg-input);padding:13px;border-radius:10px;border:1px solid var(--border);"><strong class="text-emerald">② 進場扳機</strong><p style="font-size:0.84rem;color:var(--text-secondary);margin-top:4px;">${active.trigger}</p></div>
          <div style="background:var(--bg-input);padding:13px;border-radius:10px;border:1px solid var(--border);"><strong class="text-crimson">③ 微止損位</strong><p style="font-size:0.84rem;color:var(--text-secondary);margin-top:4px;">${active.stop}</p></div>
          <div style="background:var(--bg-input);padding:13px;border-radius:10px;border:1px solid var(--border);"><strong class="text-violet">④ 賣出追蹤</strong><p style="font-size:0.84rem;color:var(--text-secondary);margin-top:4px;">${active.exit}</p></div>
        </div>
        <div class="callout callout-warn" style="margin-top:13px;margin-bottom:0;"><strong>🚫 絕對避開陷阱：</strong>${active.avoid}</div>
      </div>
    `;
    el.querySelectorAll("[data-atlas]").forEach((b) => b.addEventListener("click", () => { academy.activeAtlasId = b.dataset.atlas; saveAcademy(); renderAtlas(); }));
  }

  /* VIEW 8: Full Position Sizer & Expectancy Simulator */
  function renderCalculator() {
    const el = document.getElementById("view-calculator");
    el.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">⊞ 微止損倉位計算機 &amp; 不對稱期望值模擬器</h2>
          <p class="section-sub">落單前必算股數，徹底理解點解 22% 勝率都可以大贏</p>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 class="card-title"><span class="badge badge-emerald">工具 1</span> Martin Luk 微止損倉位計算機</h3>
          <div class="form-grid" style="margin-top:10px;">
            <div class="field"><label>帳戶總資金 (USD)</label><input type="number" id="calcEquity" value="${radar.sizerPrefs.equity}" min="100" step="500" /></div>
            <div class="field"><label>單筆風險 % (0.3%–1.0%)</label><input type="number" id="calcRiskPct" value="${radar.sizerPrefs.riskPct}" min="0.1" max="3" step="0.05" /></div>
            <div class="field"><label>交易方向</label><select id="calcSide"><option value="long">做多 Long</option><option value="short">做空 Short</option></select></div>
            <div class="field"><label>進場價 ($)</label><input type="number" id="calcEntry" value="50.20" step="0.1" /></div>
            <div class="field"><label>微止損價 ($)</label><input type="number" id="calcStop" value="49.30" step="0.1" /></div>
            <div class="field"><label>Finance the Stop 減倉 %</label><input type="number" id="calcTrimPct" value="15" min="5" max="50" step="5" /></div>
          </div>
          <div id="posCalcOutput" style="margin-top:14px;"></div>
        </div>

        <div class="card">
          <h3 class="card-title"><span class="badge badge-cyan">工具 2</span> 低勝率高倍數數學模擬器</h3>
          <div style="margin-top:12px;">
            <div class="range-row"><div class="range-head"><span>勝率 (Win Rate)</span><strong class="mono text-cyan" id="lblWinRate">22%</strong></div><input type="range" id="simWinRate" min="15" max="60" value="22" step="1" /></div>
            <div class="range-row"><div class="range-head"><span>平均盈利倍數 (Avg R)</span><strong class="mono text-emerald" id="lblAvgR">6.0R</strong></div><input type="range" id="simAvgR" min="1.5" max="15" value="6" step="0.5" /></div>
            <div class="range-row"><div class="range-head"><span>單筆風險 %</span><strong class="mono text-amber" id="lblSimRisk">0.50%</strong></div><input type="range" id="simRisk" min="0.25" max="1.5" value="0.5" step="0.05" /></div>
            <div class="range-row"><div class="range-head"><span>每年交易筆數</span><strong class="mono text-violet" id="lblTrades">250 筆</strong></div><input type="range" id="simTrades" min="50" max="600" value="250" step="10" /></div>
          </div>
          <div id="simOutput" style="margin-top:12px;"></div>
        </div>
      </div>
    `;

    function recalcPos() {
      const eq = parseFloat(document.getElementById("calcEquity").value) || 0;
      const rPct = parseFloat(document.getElementById("calcRiskPct").value) || 0.5;
      const side = document.getElementById("calcSide").value;
      const entry = parseFloat(document.getElementById("calcEntry").value) || 0;
      const stop = parseFloat(document.getElementById("calcStop").value) || 0;
      const trimPct = parseFloat(document.getElementById("calcTrimPct").value) || 15;
      const out = document.getElementById("posCalcOutput");

      const diff = side === "long" ? entry - stop : stop - entry;
      if (eq <= 0 || entry <= 0 || diff <= 0) {
        out.innerHTML = `<div class="callout callout-warn">⚠️ 請確認止損方向正確。</div>`;
        return;
      }
      const riskUsd = eq * (rPct / 100);
      const stopPct = (diff / entry) * 100;
      const shares = Math.floor(riskUsd / diff);
      const posVal = shares * entry;
      const trimSh = Math.max(1, Math.round(shares * (trimPct / 100)));
      const rPrice = (m) => (side === "long" ? entry + diff * m : entry - diff * m);

      let badge = `<span class="badge badge-emerald">✓ 極佳微止損 (≤2.5%)</span>`;
      if (stopPct > 3.5) badge = `<span class="badge badge-crimson">🚫 止損過寬 (>3.5%)</span>`;
      else if (stopPct > 2.5) badge = `<span class="badge badge-amber">⚠ 止損偏寬 (2.5%–3.5%)</span>`;

      out.innerHTML = `
        <div style="margin-bottom:9px;">${badge}</div>
        <div class="grid-2" style="gap:9px;">
          <div style="background:var(--bg-input);padding:11px;border-radius:8px;border:1px solid var(--border);"><span class="stat-label">建議落單股數</span><div class="mono text-emerald" style="font-size:1.4rem;font-weight:900;">${shares.toLocaleString()} 股</div><span class="stat-note">1R = $${riskUsd.toFixed(2)}</span></div>
          <div style="background:var(--bg-input);padding:11px;border-radius:8px;border:1px solid var(--border);"><span class="stat-label">市值 / 止損寬度</span><div class="mono text-cyan" style="font-size:1.2rem;font-weight:900;">$${posVal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div><span class="stat-note">佔資金 ${((posVal / eq) * 100).toFixed(1)}% · ${stopPct.toFixed(2)}%</span></div>
        </div>
        <table class="data-table" style="margin-top:10px;">
          <thead><tr><th>里程碑</th><th>目標價</th><th>動作</th></tr></thead>
          <tbody>
            <tr><td class="mono text-amber">+3R</td><td class="mono">$${rPrice(3).toFixed(2)}</td><td>可先減 ${trimSh} 股 (${trimPct}%)</td></tr>
            <tr><td class="mono text-emerald">+5R</td><td class="mono">$${rPrice(5).toFixed(2)}</td><td>Finance the Stop，餘下 ${shares - trimSh} 股移保本</td></tr>
            <tr><td class="mono text-cyan">+10R</td><td class="mono">$${rPrice(10).toFixed(2)}</td><td>帳面 +$${(riskUsd * 10).toFixed(0)} · 沿 9 EMA 追蹤</td></tr>
          </tbody>
        </table>
      `;
    }

    function recalcSim() {
      const wr = parseFloat(document.getElementById("simWinRate").value) / 100;
      const avgR = parseFloat(document.getElementById("simAvgR").value);
      const rPct = parseFloat(document.getElementById("simRisk").value);
      const trades = parseInt(document.getElementById("simTrades").value, 10);
      document.getElementById("lblWinRate").textContent = `${Math.round(wr * 100)}%`;
      document.getElementById("lblAvgR").textContent = `${avgR.toFixed(1)}R`;
      document.getElementById("lblSimRisk").textContent = `${rPct.toFixed(2)}%`;
      document.getElementById("lblTrades").textContent = `${trades} 筆`;

      const evR = wr * avgR - (1 - wr);
      const totalR = evR * trades;
      const geom = Math.pow(1 + (rPct / 100) * avgR, wr) * Math.pow(1 - rPct / 100, 1 - wr);
      const compRet = (Math.pow(geom, trades) - 1) * 100;
      const maxLoss = Math.round(Math.log(trades) / Math.log(1 / (1 - wr)));

      document.getElementById("simOutput").innerHTML = `
        <div class="grid-2" style="gap:9px;">
          <div style="background:var(--bg-input);padding:11px;border-radius:8px;border:1px solid var(--border);"><span class="stat-label">每筆平均期望值</span><div class="mono ${evR > 0 ? "text-emerald" : "text-crimson"}" style="font-size:1.4rem;font-weight:900;">${evR >= 0 ? "+" : ""}${evR.toFixed(2)}R</div></div>
          <div style="background:var(--bg-input);padding:11px;border-radius:8px;border:1px solid var(--border);"><span class="stat-label">年化累計理論 R 值</span><div class="mono ${evR > 0 ? "text-cyan" : "text-crimson"}" style="font-size:1.4rem;font-weight:900;">${totalR >= 0 ? "+" : ""}${totalR.toFixed(0)}R</div><span class="stat-note">複利約 ${compRet >= 0 ? "+" : ""}${Math.min(9999, compRet).toFixed(0)}%</span></div>
        </div>
        <div class="callout ${evR > 0 ? "callout-tip" : "callout-warn"}" style="margin-top:11px;margin-bottom:0;">
          ${evR > 0 ? `統計上全年 ${trades} 筆入面有機會遇到連續 <strong>${maxLoss} 次止損</strong>，但單筆鎖死 ${rPct.toFixed(2)}% 風險只回撤約 ${(maxLoss * rPct).toFixed(1)}%，頂得住就食到大浪！` : "⚠️ 目前參數期望值為負，請收窄止損或拉大盈虧比！"}
        </div>
      `;
    }

    ["calcEquity", "calcRiskPct", "calcSide", "calcEntry", "calcStop", "calcTrimPct"].forEach((id) => document.getElementById(id).addEventListener("input", recalcPos));
    ["simWinRate", "simAvgR", "simRisk", "simTrades"].forEach((id) => document.getElementById(id).addEventListener("input", recalcSim));
    recalcPos();
    recalcSim();
  }

  /* VIEW 9: HK Routine & 10-Item Pre-Trade Checklist */
  function renderRoutine() {
    const el = document.getElementById("view-routine");
    const items = window.MartinData.checklist;
    const checkedCount = items.filter((it) => academy.checklist[it.id]).length;
    const criticalMissed = items.filter((it) => it.weight === "critical" && !academy.checklist[it.id]);

    let vCls = "fail", vTitle = `🚫 禁止進場（尚欠 ${criticalMissed.length} 項關鍵條件）`, vDesc = "缺少關鍵條件一律唔出手！";
    if (checkedCount === items.length) { vCls = "pass"; vTitle = "✅ A+ 頂級機會！完全符合系統紀律"; vDesc = "可按計算機股數執行，成交秒掛硬止損！"; }
    else if (criticalMissed.length === 0 && checkedCount >= 8) { vCls = "warn"; vTitle = `⚠ B+ 合格（已完成 ${checkedCount}/10，關鍵全過）`; vDesc = "可按標準或半倉風險執行。"; }

    el.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">☑ 香港時區實戰作息 &amp; 進場前 10 項檢核表</h2>
          <p class="section-sub">落單前花 30 秒打勾，過濾 90% 衝動單</p>
        </div>
        <button class="btn btn-ghost btn-sm" id="btnResetChecklist">清空檢核表</button>
      </div>

      <div class="grid-2" style="align-items:start;">
        <div class="card">
          <h3 class="card-title"><span class="badge badge-emerald">進場門神</span> 10 項交易前紀律檢核</h3>
          <div style="margin-top:8px;">
            ${items
              .map((it) => {
                const c = !!academy.checklist[it.id];
                return `
                  <label class="checklist-item ${c ? "checked" : ""}">
                    <input type="checkbox" data-check="${it.id}" ${c ? "checked" : ""} />
                    <div>
                      <div style="font-weight:700;font-size:0.85rem;">${it.title} ${it.weight === "critical" ? `<span class="badge badge-crimson" style="font-size:0.63rem;">關鍵</span>` : ""}</div>
                      <div style="font-size:0.76rem;color:var(--text-muted);">${it.desc}</div>
                    </div>
                  </label>
                `;
              })
              .join("")}
          </div>
          <div class="verdict-box ${vCls}"><div style="font-weight:900;">${vTitle}</div><div style="font-size:0.8rem;margin-top:3px;">${vDesc}</div></div>
        </div>

        <div class="card">
          <h3 class="card-title"><span class="badge badge-cyan">香港時區優勢</span> 每日美股實戰作息 (HKT)</h3>
          <div style="margin-top:9px;">
            ${window.MartinData.hkRoutine
              .map(
                (r, i) => `
              <div class="funnel-step">
                <div class="funnel-badge">${i + 1}</div>
                <div>
                  <div class="mono text-amber" style="font-size:0.74rem;font-weight:800;">${r.time}</div>
                  <div style="font-weight:800;font-size:0.86rem;">${r.phase}</div>
                  <div style="font-size:0.78rem;color:var(--text-secondary);">${r.tasks}</div>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-check]").forEach((cb) => cb.addEventListener("change", () => { academy.checklist[cb.dataset.check] = cb.checked; saveAcademy(); renderRoutine(); }));
    document.getElementById("btnResetChecklist").addEventListener("click", () => { academy.checklist = {}; saveAcademy(); renderRoutine(); });
  }

  /* VIEW 10: Visual Chart Quiz & 8-Week Roadmap */
  function renderQuiz() {
    const el = document.getElementById("view-quiz");
    const qs = window.MartinData.quiz;
    const ansCount = Object.keys(academy.quizAnswers).length;
    const okCount = qs.filter((q) => academy.quizAnswers[q.id] === q.correct).length;

    el.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">★ 實戰睇圖測驗 &amp; 8 週由零到實戰路線圖</h2>
          <p class="section-sub">檢驗你嘅紀律反應，再按週完成實戰升級</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="badge badge-emerald" style="font-size:0.8rem;padding:4px 11px;">得分：${okCount} / ${qs.length}（已答 ${ansCount}）</span>
          <button class="btn btn-ghost btn-sm" id="btnResetQuiz">重做測驗</button>
        </div>
      </div>

      ${qs
        .map((q, i) => {
          const picked = academy.quizAnswers[q.id];
          const done = picked !== undefined;
          return `
            <div class="card" style="margin-bottom:13px;">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                <span class="badge badge-cyan">第 ${i + 1} / ${qs.length} 題</span>
                ${done ? (picked === q.correct ? `<span class="badge badge-emerald">✓ 答啱</span>` : `<span class="badge badge-crimson">✗ 答錯</span>`) : ""}
              </div>
              <p style="font-weight:700;font-size:0.9rem;margin-bottom:8px;">${q.question}</p>
              ${q.chartKey ? `<div style="margin:9px 0;">${window.MartinCharts.renderQuizChart(q.chartKey)}</div>` : ""}
              ${q.options
                .map((opt, oi) => {
                  let cls = "";
                  if (done) { if (oi === q.correct) cls = "correct"; else if (oi === picked) cls = "wrong"; }
                  return `<button class="quiz-option ${cls}" data-qid="${q.id}" data-opt="${oi}" ${done ? "disabled" : ""}>${opt}</button>`;
                })
                .join("")}
              ${done ? `<div class="callout ${picked === q.correct ? "callout-tip" : "callout-warn"}" style="margin-top:8px;margin-bottom:0;"><strong>解析：</strong>${q.explain}</div>` : ""}
            </div>
          `;
        })
        .join("")}

      <div class="section-header" style="margin-top:24px;">
        <div><h3 class="section-title">🗺️ 8 週漸進式訓練路線圖</h3></div>
      </div>
      <div class="card">
        ${window.MartinData.roadmap
          .map((w, i) => {
            const done = academy.completedWeeks.includes(i);
            return `
              <label class="checklist-item ${done ? "checked" : ""}">
                <input type="checkbox" data-week="${i}" ${done ? "checked" : ""} />
                <div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><span class="badge badge-cyan">${w.week}</span><strong>${w.phase}：${w.goal}</strong></div>
                  <p style="font-size:0.8rem;color:var(--text-secondary);margin-top:3px;">${w.tasks}</p>
                </div>
              </label>
            `;
          })
          .join("")}
      </div>
    `;

    el.querySelectorAll("[data-qid]").forEach((b) => b.addEventListener("click", () => { academy.quizAnswers[b.dataset.qid] = parseInt(b.dataset.opt, 10); saveAcademy(); renderQuiz(); }));
    document.getElementById("btnResetQuiz").addEventListener("click", () => { academy.quizAnswers = {}; saveAcademy(); renderQuiz(); });
    el.querySelectorAll("[data-week]").forEach((cb) => cb.addEventListener("change", () => {
      const idx = parseInt(cb.dataset.week, 10);
      academy.completedWeeks = cb.checked ? [...new Set([...academy.completedWeeks, idx])] : academy.completedWeeks.filter((x) => x !== idx);
      saveAcademy();
      renderQuiz();
    }));
  }

  /* ---------------------------------------------------------
     Init
     --------------------------------------------------------- */
  function init() {
    renderRegimeBanner();
    document.querySelectorAll(".nav-item").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
      const bd = document.getElementById("mobileBackdrop");
      if (bd) bd.classList.toggle("open");
    });
    const bdEl = document.getElementById("mobileBackdrop");
    if (bdEl) {
      bdEl.addEventListener("click", () => {
        document.getElementById("sidebar").classList.remove("open");
        bdEl.classList.remove("open");
      });
    }
    document.getElementById("btnResetProgress").addEventListener("click", () => {
      if (confirm("確定重設學院課程進度、檢核表同測驗紀錄？（不會刪除你的個人實戰筆記）")) {
        academy = { ...defaultAcademy, activeTab: academy.activeTab };
        saveAcademy();
        renderCurrentView();
      }
    });

    const mobRefresh = document.getElementById("mobileRefreshBtn");
    if (mobRefresh) {
      mobRefresh.addEventListener("click", () => {
        window.location.href = window.location.pathname + "?r=" + Date.now();
      });
    }
    document.querySelectorAll(".mob-tab").forEach((b) => {
      b.addEventListener("click", () => {
        const t = b.dataset.mobtab;
        if (t === "more") {
          document.getElementById("sidebar").classList.toggle("open");
          const bd = document.getElementById("mobileBackdrop");
          if (bd) bd.classList.toggle("open");
        } else {
          switchTab(t);
        }
      });
    });

    updateClocks();
    setInterval(updateClocks, 1000);
    updateSidebarStats();
    switchTab(academy.activeTab || "watchlist");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
