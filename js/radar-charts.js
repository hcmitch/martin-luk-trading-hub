/* =========================================================
   Real-Data Interactive SVG Candlestick & Equity Chart Engine
   ========================================================= */

window.RadarCharts = (function () {
  const C = {
    grid: "#152035",
    up: "#10b981",
    down: "#f43f5e",
    e9: "#38bdf8",
    e21: "#a78bfa",
    e50: "#fb923c",
    av: "#f59e0b",
    entry: "#10b981",
    stop: "#f43f5e",
    text: "#cbd5e1",
    muted: "#64748b"
  };

  function polyline(pts, stroke, width = 1.8, dash = "") {
    if (pts.length < 2) return "";
    const str = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    return `<polyline fill="none" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ""} stroke-linejoin="round" stroke-linecap="round" points="${str}" />`;
  }

  /* ---------------------------------------------------------
     Interactive Real 65-Day Stock Candlestick Chart
     --------------------------------------------------------- */
  function renderStockChart(pick, containerId, tooltipId) {
    const container = document.getElementById(containerId);
    const tip = document.getElementById(tooltipId);
    if (!container || !pick || !pick.bars || pick.bars.length === 0) return;

    const bars = pick.bars;
    const w = 620, h = 295;
    const padL = 10, padR = 56, padT = 18, padB = 64;
    const priceH = h - padT - padB;
    const volBase = h - 14;
    const volMaxH = 42;

    const prices = [];
    bars.forEach((b) => {
      prices.push(b.h, b.l);
      if (b.e50) prices.push(b.e50);
    });
    prices.push(pick.entry, pick.stop);

    const minP = Math.min(...prices) * 0.985;
    const maxP = Math.max(...prices) * 1.015;
    const maxV = Math.max(...bars.map((b) => b.v || 1));

    const step = (w - padL - padR) / bars.length;
    const xAt = (i) => padL + i * step + step / 2;
    const yAt = (p) => padT + ((maxP - p) / Math.max(0.01, maxP - minP)) * priceH;

    // Grid & Y labels
    let grid = "";
    for (let i = 0; i <= 4; i++) {
      const y = padT + (priceH * i) / 4;
      const pv = maxP - ((maxP - minP) * i) / 4;
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="1" />`;
      grid += `<text x="${w - padR + 5}" y="${(y + 3.5).toFixed(1)}" fill="${C.muted}" font-size="9.5" font-family="monospace">${pv.toFixed(pv >= 100 ? 0 : 2)}</text>`;
    }

    const e9Pts = bars.map((b, i) => [xAt(i), yAt(b.e9)]);
    const e21Pts = bars.map((b, i) => [xAt(i), yAt(b.e21)]);
    const e50Pts = bars.map((b, i) => [xAt(i), yAt(b.e50)]);
    const avPts = [];
    bars.forEach((b, i) => {
      if (b.av !== null && b.av !== undefined) avPts.push([xAt(i), yAt(b.av)]);
    });

    const cw = Math.max(3, Math.min(8, step * 0.65));
    let candlesSvg = "";
    let volSvg = "";
    let hitZones = "";

    bars.forEach((b, i) => {
      const x = xAt(i);
      const up = b.c >= b.o;
      const col = up ? C.up : C.down;
      const top = Math.min(yAt(b.o), yAt(b.c));
      const bh = Math.max(1.6, Math.abs(yAt(b.c) - yAt(b.o)));

      candlesSvg += `<line x1="${x.toFixed(1)}" y1="${yAt(b.h).toFixed(1)}" x2="${x.toFixed(1)}" y2="${yAt(b.l).toFixed(1)}" stroke="${col}" stroke-width="1.2" />`;
      candlesSvg += `<rect x="${(x - cw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${cw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${col}" rx="0.8" />`;

      const vh = ((b.v || 0) / maxV) * volMaxH;
      volSvg += `<rect x="${(x - cw / 2).toFixed(1)}" y="${(volBase - vh).toFixed(1)}" width="${cw.toFixed(1)}" height="${Math.max(1, vh).toFixed(1)}" fill="${up ? "rgba(16,185,129,0.35)" : "rgba(244,63,94,0.35)"}" />`;

      hitZones += `<rect class="bar-hit" data-i="${i}" x="${(x - step / 2).toFixed(1)}" y="${padT}" width="${step.toFixed(1)}" height="${h - padT - 10}" fill="transparent" />`;
    });

    const entryY = yAt(pick.entry);
    const stopY = yAt(pick.stop);

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
        ${grid}
        ${polyline(e50Pts, C.e50, 1.6)}
        ${polyline(e21Pts, C.e21, 1.6)}
        ${polyline(e9Pts, C.e9, 1.7)}
        ${polyline(avPts, C.av, 2.0, "4,2")}
        ${candlesSvg}
        ${volSvg}
        <!-- Entry & Stop Lines -->
        <line x1="${padL}" y1="${entryY.toFixed(1)}" x2="${w - padR}" y2="${entryY.toFixed(1)}" stroke="${C.entry}" stroke-width="1.3" stroke-dasharray="4,3" />
        <rect x="${w - padR + 2}" y="${(entryY - 7).toFixed(1)}" width="52" height="14" rx="3" fill="${C.entry}" />
        <text x="${w - padR + 28}" y="${(entryY + 3).toFixed(1)}" text-anchor="middle" fill="#04101c" font-size="8.5" font-weight="800" font-family="monospace">E ${pick.entry}</text>

        <line x1="${padL}" y1="${stopY.toFixed(1)}" x2="${w - padR}" y2="${stopY.toFixed(1)}" stroke="${C.stop}" stroke-width="1.3" stroke-dasharray="3,2" />
        <rect x="${w - padR + 2}" y="${(stopY - 7).toFixed(1)}" width="52" height="14" rx="3" fill="${C.stop}" />
        <text x="${w - padR + 28}" y="${(stopY + 3).toFixed(1)}" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="800" font-family="monospace">S ${pick.stop}</text>

        <!-- Crosshair vertical line -->
        <line id="${containerId}-xhair" x1="0" y1="${padT}" x2="0" y2="${volBase}" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-dasharray="2,2" visibility="hidden" />
        ${hitZones}
      </svg>
    `;

    const last = bars[bars.length - 1];
    function showBar(b) {
      if (!tip || !b) return;
      const volM = ((b.v || 0) / 1e6).toFixed(2);
      tip.innerHTML = `
        <span style="color:#fff;font-weight:800;">${b.d}</span>
        <span>O:${b.o} H:${b.h} L:${b.l} <strong class="${b.c >= b.o ? "text-emerald" : "text-crimson"}">C:${b.c}</strong></span>
        <span>Vol:${volM}M</span>
        <span style="color:${C.e9}">9E:${b.e9}</span>
        <span style="color:${C.e21}">21E:${b.e21}</span>
        <span style="color:${C.e50}">50E:${b.e50}</span>
        ${b.av ? `<span style="color:${C.av}">AVWAP:${b.av}</span>` : ""}
      `;
    }
    showBar(last);

    const xhair = document.getElementById(`${containerId}-xhair`);
    container.querySelectorAll(".bar-hit").forEach((rect) => {
      rect.addEventListener("mouseenter", () => {
        const i = parseInt(rect.dataset.i, 10);
        showBar(bars[i]);
        if (xhair) {
          xhair.setAttribute("x1", xAt(i).toFixed(1));
          xhair.setAttribute("x2", xAt(i).toFixed(1));
          xhair.setAttribute("visibility", "visible");
        }
      });
    });

    container.addEventListener("mouseleave", () => {
      showBar(last);
      if (xhair) xhair.setAttribute("visibility", "hidden");
    });
  }

  /* ---------------------------------------------------------
     Cumulative R-Multiple Equity Curve for Performance Tracker
     --------------------------------------------------------- */
  function renderEquityCurve(triggeredRows, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const sorted = [...triggeredRows].sort((a, b) => (a.entryDate || a.pickDate).localeCompare(b.entryDate || b.pickDate));
    if (sorted.length === 0) {
      container.innerHTML = `<div class="text-muted" style="padding:30px;text-align:center;">暫無已觸發進場嘅歷史紀錄</div>`;
      return;
    }

    const w = 820, h = 230;
    const padL = 48, padR = 26, padT = 24, padB = 34;

    const curve = [{ label: "Start", r: 0, sym: "" }];
    let cum = 0;
    sorted.forEach((row) => {
      cum += Number(row.rMultiple || 0);
      curve.push({ label: row.entryDate || row.pickDate, r: Number(cum.toFixed(2)), sym: row.symbol, delta: row.rMultiple });
    });

    const minR = Math.min(-2, ...curve.map((c) => c.r)) - 1;
    const maxR = Math.max(4, ...curve.map((c) => c.r)) + 1.5;

    const xAt = (i) => padL + (i / Math.max(1, curve.length - 1)) * (w - padL - padR);
    const yAt = (r) => padT + ((maxR - r) / Math.max(1, maxR - minR)) * (h - padT - padB);

    const pts = curve.map((c, i) => [xAt(i), yAt(c.r)]);
    const zeroY = yAt(0);
    const areaPts = `${xAt(0)},${zeroY} ` + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + ` ${xAt(curve.length - 1)},${zeroY}`;
    const finalR = curve[curve.length - 1].r;
    const strokeCol = finalR >= 0 ? C.up : C.down;

    let grid = "";
    for (let i = 0; i <= 4; i++) {
      const y = padT + ((h - padT - padB) * i) / 4;
      const rv = maxR - ((maxR - minR) * i) / 4;
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="${C.grid}" />`;
      grid += `<text x="6" y="${(y + 4).toFixed(1)}" fill="${C.muted}" font-size="10" font-family="monospace">${rv >= 0 ? "+" : ""}${rv.toFixed(1)}R</text>`;
    }

    const dots = curve
      .map((c, i) => {
        if (i === 0) return "";
        const col = c.delta >= 3 ? "#f59e0b" : c.delta > 0 ? C.up : C.down;
        const rSize = c.delta >= 3 ? 4.5 : 2.8;
        return `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(c.r).toFixed(1)}" r="${rSize}" fill="${col}"><title>${c.label} ${c.sym}: ${c.delta >= 0 ? "+" : ""}${c.delta}R (累計 ${c.r >= 0 ? "+" : ""}${c.r}R)</title></circle>`;
      })
      .join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
        ${grid}
        <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${w - padR}" y2="${zeroY.toFixed(1)}" stroke="#3b4d6d" stroke-width="1.2" stroke-dasharray="4,4" />
        <polygon points="${areaPts}" fill="${finalR >= 0 ? "rgba(16,185,129,0.12)" : "rgba(244,63,94,0.12)"}" />
        ${polyline(pts, strokeCol, 2.6)}
        ${dots}
        <text x="${w - padR}" y="${padT - 6}" text-anchor="end" fill="${strokeCol}" font-size="12" font-weight="800" font-family="monospace">
          累計表現：${finalR >= 0 ? "+" : ""}${finalR.toFixed(2)}R（共 ${sorted.length} 筆觸發交易 · 金色點 = ≥3R 大贏家）
        </text>
        <text x="${padL}" y="${h - 8}" fill="${C.muted}" font-size="10">${sorted[0].pickDate}</text>
        <text x="${w - padR}" y="${h - 8}" text-anchor="end" fill="${C.muted}" font-size="10">${sorted[sorted.length - 1].pickDate}</text>
      </svg>
    `;
  }

  /* ---------------------------------------------------------
     Hot Themes / Sectors Horizontal Relative Performance Bar Chart
     --------------------------------------------------------- */
  function renderThemeBarChart(themes, metricKey, spyVal, containerId, onPickTheme) {
    const container = document.getElementById(containerId);
    if (!container || !themes || themes.length === 0) return;

    const sorted = [...themes].sort((a, b) => Number(b[metricKey] || 0) - Number(a[metricKey] || 0));
    const vals = sorted.map((t) => Number(t[metricKey] || 0));
    vals.push(Number(spyVal || 0), 0);

    const maxAbs = Math.max(4, ...vals.map((v) => Math.abs(v))) * 1.15;
    const minV = Math.min(-2, ...vals) * 1.1;
    const maxV = Math.max(4, ...vals) * 1.15;

    const w = 820;
    const rowH = 29;
    const padL = 238, padR = 68, padT = 24, padB = 18;
    const h = padT + sorted.length * rowH + padB;
    const plotW = w - padL - padR;

    const xAt = (v) => padL + ((v - minV) / Math.max(1, maxV - minV)) * plotW;
    const x0 = xAt(0);
    const xSpy = xAt(Number(spyVal || 0));

    let rowsSvg = "";
    sorted.forEach((t, i) => {
      const y = padT + i * rowH;
      const v = Number(t[metricKey] || 0);
      const xv = xAt(v);
      const bx = Math.min(x0, xv);
      const bw = Math.max(3, Math.abs(xv - x0));
      const beatsSpy = v >= Number(spyVal || 0);
      const col = v < 0 ? C.down : beatsSpy ? C.up : "#38bdf8";

      const shortName = t.name.length > 21 ? t.name.slice(0, 20) + "…" : t.name;
      const valText = `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`;

      rowsSvg += `
        <g class="theme-bar-row" data-tid="${t.id}" style="cursor:pointer;">
          <rect x="4" y="${y}" width="${w - 8}" height="${rowH - 3}" rx="5" fill="${i % 2 === 0 ? "rgba(255,255,255,0.015)" : "transparent"}" />
          <text x="${padL - 10}" y="${y + 17}" text-anchor="end" fill="#e2e8f0" font-size="11.5" font-weight="700" font-family="sans-serif">${shortName}</text>
          <rect x="${bx.toFixed(1)}" y="${y + 5}" width="${bw.toFixed(1)}" height="16" rx="4" fill="${col}" fill-opacity="0.86" />
          <text x="${(v >= 0 ? xv + 6 : bx - 6).toFixed(1)}" y="${y + 17}" text-anchor="${v >= 0 ? "start" : "end"}" fill="${col}" font-size="11" font-weight="800" font-family="monospace">${valText}</text>
        </g>
      `;
    });

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;">
        <line x1="${x0.toFixed(1)}" y1="${padT - 6}" x2="${x0.toFixed(1)}" y2="${h - padB}" stroke="#3b4d6d" stroke-width="1.2" />
        <line x1="${xSpy.toFixed(1)}" y1="${padT - 6}" x2="${xSpy.toFixed(1)}" y2="${h - padB}" stroke="${C.av}" stroke-width="1.5" stroke-dasharray="4,3" />
        <text x="${xSpy.toFixed(1)}" y="13" text-anchor="middle" fill="${C.av}" font-size="10.5" font-weight="800" font-family="monospace">SPY 基準 (${Number(spyVal || 0) >= 0 ? "+" : ""}${Number(spyVal || 0).toFixed(1)}%)</text>
        ${rowsSvg}
      </svg>
    `;

    if (typeof onPickTheme === "function") {
      container.querySelectorAll(".theme-bar-row").forEach((g) => {
        g.addEventListener("click", () => onPickTheme(g.dataset.tid));
      });
    }
  }

  /* ---------------------------------------------------------
     Interactive JdK Relative Rotation Graph (RRG — 板塊輪動圖)
     Smart Outlier-Resistant Auto-Zoom + Large Readable Fonts
     + Anti-Collision Label De-Overlap
     --------------------------------------------------------- */
  function renderRRGChart(items, opts, containerId, infoId) {
    const container = document.getElementById(containerId);
    const infoEl = document.getElementById(infoId);
    if (!container || !items || items.length === 0) {
      if (container) container.innerHTML = `<div class="text-muted" style="padding:28px;text-align:center;">暫無板塊輪動圖數據，請先執行 UPDATE_WATCHLIST.bat 更新。</div>`;
      return;
    }

    const trailDays = opts.trailDays || 3;
    const ptCount = trailDays + 1;
    const selectedSym = opts.highlightSym || null;
    const autoZoom = opts.autoZoom !== false; // Default ON: zooms tightly on the core cluster!

    const slicedItems = items.map((it) => ({
      ...it,
      activeTrail: (it.trail || []).slice(-ptCount)
    }));

    // Collect all x/y values to calculate smart tight bounds
    const allXs = [];
    const allYs = [];
    slicedItems.forEach((it) => {
      it.activeTrail.forEach((pt) => {
        allXs.push(pt.x);
        allYs.push(pt.y);
      });
    });

    function percentile(arr, p) {
      const s = [...arr].sort((a, b) => a - b);
      const idx = Math.max(0, Math.min(s.length - 1, Math.floor((s.length - 1) * p)));
      return s[idx];
    }

    let minX, maxX, minY, maxY;
    if (autoZoom && allXs.length >= 6) {
      // Ignore single extreme outliers (e.g. IBIT at 87 when 18 other ETFs sit in 96..105)
      const loX = Math.min(97.8, percentile(allXs, 0.08));
      const hiX = Math.max(102.2, percentile(allXs, 0.96));
      const loY = Math.min(97.5, percentile(allYs, 0.06));
      const hiY = Math.max(102.5, percentile(allYs, 0.96));
      const padX = Math.max(1.2, (hiX - loX) * 0.16);
      const padY = Math.max(1.2, (hiY - loY) * 0.18);
      minX = Math.floor((loX - padX) * 2) / 2;
      maxX = Math.ceil((hiX + padX) * 2) / 2;
      minY = Math.floor((loY - padY) * 2) / 2;
      maxY = Math.ceil((hiY + padY) * 2) / 2;
      // Ensure (100, 100) crosshair stays nicely visible inside plot
      minX = Math.min(minX, 98.5);
      maxX = Math.max(maxX, 101.5);
      minY = Math.min(minY, 98.5);
      maxY = Math.max(maxY, 101.5);
    } else {
      const loX = Math.min(97, ...allXs);
      const hiX = Math.max(103, ...allXs);
      const loY = Math.min(97, ...allYs);
      const hiY = Math.max(103, ...allYs);
      minX = Math.floor(loX - 1.5);
      maxX = Math.ceil(hiX + 1.5);
      minY = Math.floor(loY - 1.5);
      maxY = Math.ceil(hiY + 1.5);
    }

    // Tighter viewBox (720 x 520) -> ~35% larger, much sharper text on desktop & iPhone!
    const w = 720, h = 520;
    const padL = 52, padR = 22, padT = 22, padB = 42;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const xAt = (v) => padL + ((clamp(v, minX + 0.15, maxX - 0.15) - minX) / Math.max(1, maxX - minX)) * plotW;
    const yAt = (v) => padT + ((maxY - clamp(v, minY + 0.15, maxY - 0.15)) / Math.max(1, maxY - minY)) * plotH;
    const cx = padL + ((100 - minX) / Math.max(1, maxX - minX)) * plotW;
    const cy = padT + ((maxY - 100) / Math.max(1, maxY - minY)) * plotH;

    // Quadrant membership lists
    const qMap = { Improving: [], Leading: [], Weakening: [], Lagging: [] };
    const clippedOutliers = [];
    slicedItems.forEach((it) => {
      if (qMap[it.quadrant]) qMap[it.quadrant].push(it.symbol);
      const head = it.activeTrail[it.activeTrail.length - 1];
      if (head && (head.x < minX || head.x > maxX || head.y < minY || head.y > maxY)) {
        clippedOutliers.push(`${it.symbol} (${head.x}, ${head.y})`);
      }
    });

    // Clean grid lines & bigger axis ticks
    let gridSvg = "";
    const rangeX = maxX - minX;
    const rangeY = maxY - minY;
    const stepX = rangeX <= 8 ? 1 : rangeX <= 16 ? 2 : 5;
    const stepY = rangeY <= 8 ? 1 : rangeY <= 16 ? 2 : 5;

    for (let v = Math.ceil(minX / stepX) * stepX; v <= maxX; v += stepX) {
      const gx = padL + ((v - minX) / rangeX) * plotW;
      gridSvg += `<line x1="${gx.toFixed(1)}" y1="${padT}" x2="${gx.toFixed(1)}" y2="${h - padB}" stroke="rgba(255,255,255,0.06)" stroke-width="1" />`;
      gridSvg += `<text x="${gx.toFixed(1)}" y="${h - padB + 17}" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-family="monospace">${v.toFixed(v % 1 === 0 ? 0 : 1)}</text>`;
    }
    for (let v = Math.ceil(minY / stepY) * stepY; v <= maxY; v += stepY) {
      const gy = padT + ((maxY - v) / rangeY) * plotH;
      gridSvg += `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${w - padR}" y2="${gy.toFixed(1)}" stroke="rgba(255,255,255,0.06)" stroke-width="1" />`;
      gridSvg += `<text x="${padL - 8}" y="${(gy + 4).toFixed(1)}" text-anchor="end" fill="#94a3b8" font-size="11.5" font-family="monospace">${v.toFixed(v % 1 === 0 ? 0 : 1)}</text>`;
    }

    // Subtle corner quadrant headers (no oversized boxes blocking arrows!)
    function cornerLabel(x, y, titleEn, titleZh, syms, alignRight = false) {
      const anchor = alignRight ? "end" : "start";
      const countTxt = syms.length ? `(${syms.length})` : "";
      const preview = syms.length ? syms.slice(0, 6).join(" ") + (syms.length > 6 ? " …" : "") : "—";
      return `
        <g style="pointer-events:none;">
          <text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" fill="rgba(241,245,249,0.85)" font-size="13" font-weight="800" font-family="sans-serif">${titleEn} · ${titleZh} ${countTxt}</text>
          <text x="${x.toFixed(1)}" y="${(y + 15).toFixed(1)}" text-anchor="${anchor}" fill="rgba(148,163,184,0.85)" font-size="10.5" font-weight="600" font-family="monospace">${preview}</text>
        </g>
      `;
    }

    // Compute raw head positions + initial label positions, then run anti-collision de-overlap!
    const nodes = slicedItems
      .filter((it) => it.activeTrail && it.activeTrail.length >= 2)
      .map((it, idx) => {
        const pts = it.activeTrail.map((p) => [xAt(p.x), yAt(p.y)]);
        const head = pts[pts.length - 1];
        const prev = pts[pts.length - 2];
        const dx = head[0] - prev[0];
        const dy = head[1] - prev[1];
        const isOutlier = (it.activeTrail[it.activeTrail.length - 1].x < minX || it.activeTrail[it.activeTrail.length - 1].x > maxX || it.activeTrail[it.activeTrail.length - 1].y < minY || it.activeTrail[it.activeTrail.length - 1].y > maxY);
        return {
          it, idx, pts, head, isOutlier,
          lx: clamp(head[0] + (dx >= 0 ? 12 : -12), padL + 28, w - padR - 28),
          ly: clamp(head[1] + (dy >= 0 ? 15 : -10), padT + 34, h - padB - 28)
        };
      });

    // Gentle iterative label repulsion so overlapping ETF labels spread cleanly
    for (let iter = 0; iter < 18; iter++) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = b.lx - a.lx;
          const dy = b.ly - a.ly;
          const minDx = 44, minDy = 17;
          if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
            const pushY = (minDy - Math.abs(dy)) * 0.55;
            const pushX = (minDx - Math.abs(dx)) * 0.18;
            if (dy >= 0) { a.ly -= pushY; b.ly += pushY; } else { a.ly += pushY; b.ly -= pushY; }
            if (dx >= 0) { a.lx -= pushX; b.lx += pushX; } else { a.lx += pushX; b.lx -= pushX; }
            a.lx = clamp(a.lx, padL + 28, w - padR - 28);
            b.lx = clamp(b.lx, padL + 28, w - padR - 28);
            a.ly = clamp(a.ly, padT + 34, h - padB - 24);
            b.ly = clamp(b.ly, padT + 34, h - padB - 24);
          }
        }
      }
    }

    let defsSvg = "<defs>";
    let trailsSvg = "";

    nodes.forEach((nd) => {
      const { it, idx, pts, head, lx, ly, isOutlier } = nd;
      const col = it.color || "#38bdf8";
      const mid = `rrg-arr-${idx}`;
      defsSvg += `<marker id="${mid}" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><polygon points="0 1, 7.2 4, 0 7" fill="${col}" /></marker>`;

      const isDim = selectedSym && selectedSym !== it.symbol;
      const isHi = selectedSym && selectedSym === it.symbol;
      const op = isDim ? 0.13 : 1;
      const sw = isHi ? 3.8 : 2.5;

      const linePts = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
      let dotsSvg = "";
      pts.forEach((pt, pi) => {
        if (pi < pts.length - 1) {
          dotsSvg += `<circle cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="${pi === 0 ? 2.6 : 3.4}" fill="${col}" fill-opacity="0.7" />`;
        }
      });

      // Subtle leader line if label moved far from dot
      const distLbl = Math.hypot(lx - head[0], ly - head[1]);
      const leader = distLbl > 20
        ? `<line x1="${head[0].toFixed(1)}" y1="${head[1].toFixed(1)}" x2="${lx.toFixed(1)}" y2="${(ly - 4).toFixed(1)}" stroke="${col}" stroke-opacity="0.4" stroke-width="1" />`
        : "";

      const lblText = isOutlier ? `${it.symbol}*` : it.symbol;

      trailsSvg += `
        <g class="rrg-node" data-sym="${it.symbol}" style="cursor:pointer;opacity:${op};transition:opacity 0.14s ease;">
          <polyline fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" points="${linePts}" marker-end="url(#${mid})" />
          ${dotsSvg}
          <circle cx="${head[0].toFixed(1)}" cy="${head[1].toFixed(1)}" r="${isHi ? 6.5 : 5}" fill="${col}" stroke="#0b0d12" stroke-width="1.5" />
          ${leader}
          <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="${col}" font-size="${isHi ? 14.5 : 12.8}" font-weight="800" font-family="monospace" paint-order="stroke" stroke="#0b0d12" stroke-width="4">${lblText}</text>
        </g>
      `;
    });
    defsSvg += "</defs>";

    const outlierNote = clippedOutliers.length > 0
      ? `<div style="font-size:0.74rem;color:var(--text-muted);margin-top:6px;">* 系統已自動縮放聚焦核心密集區；極端離群板塊固定顯示於邊緣：<strong>${clippedOutliers.join(" · ")}</strong>（可按上方「全景」查看完整座標）</div>`
      : "";

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;background:#0c0f15;border-radius:10px;border:1px solid rgba(255,255,255,0.08);">
        ${defsSvg}
        <!-- 4 Soft Tinted Quadrants -->
        <rect x="${padL}" y="${padT}" width="${Math.max(0, cx - padL).toFixed(1)}" height="${Math.max(0, cy - padT).toFixed(1)}" fill="rgba(59,130,246,0.085)" />
        <rect x="${cx.toFixed(1)}" y="${padT}" width="${Math.max(0, w - padR - cx).toFixed(1)}" height="${Math.max(0, cy - padT).toFixed(1)}" fill="rgba(34,197,94,0.095)" />
        <rect x="${padL}" y="${cy.toFixed(1)}" width="${Math.max(0, cx - padL).toFixed(1)}" height="${Math.max(0, h - padB - cy).toFixed(1)}" fill="rgba(239,68,68,0.085)" />
        <rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${Math.max(0, w - padR - cx).toFixed(1)}" height="${Math.max(0, h - padB - cy).toFixed(1)}" fill="rgba(234,179,8,0.085)" />

        ${gridSvg}

        <!-- Center Crosshairs at (100, 100) -->
        <line x1="${cx.toFixed(1)}" y1="${padT}" x2="${cx.toFixed(1)}" y2="${h - padB}" stroke="rgba(255,255,255,0.42)" stroke-width="1.3" />
        <line x1="${padL}" y1="${cy.toFixed(1)}" x2="${w - padR}" y2="${cy.toFixed(1)}" stroke="rgba(255,255,255,0.42)" stroke-width="1.3" />

        <!-- Clean Corner Quadrant Headers -->
        ${cornerLabel(padL + 10, padT + 18, "Improving", "轉強", qMap.Improving, false)}
        ${cornerLabel(w - padR - 10, padT + 18, "Leading", "領先", qMap.Leading, true)}
        ${cornerLabel(padL + 10, h - padB - 24, "Lagging", "落後", qMap.Lagging, false)}
        ${cornerLabel(w - padR - 10, h - padB - 24, "Weakening", "轉弱", qMap.Weakening, true)}

        <!-- Trails -->
        ${trailsSvg}

        <!-- Axis Titles -->
        <text x="${(padL + plotW / 2).toFixed(1)}" y="${h - 7}" text-anchor="middle" fill="#cbd5e1" font-size="12" font-weight="700">JdK RS-Ratio (相對強度) →</text>
        <text x="15" y="${(padT + plotH / 2).toFixed(1)}" text-anchor="middle" fill="#cbd5e1" font-size="12" font-weight="700" transform="rotate(-90 15 ${(padT + plotH / 2).toFixed(1)})">JdK RS-Momentum (相對動能) →</text>
      </svg>
      ${outlierNote}
    `;

    function describeItem(it) {
      if (!infoEl || !it) return;
      const tr = it.activeTrail;
      const first = tr[0], last = tr[tr.length - 1];
      const dx = (last.x - first.x).toFixed(2);
      const dy = (last.y - first.y).toFixed(2);
      const pathTxt = tr.map((p) => `${p.d.slice(5)}(${p.x},${p.y})`).join(" → ");
      infoEl.innerHTML = `
        <strong style="color:${it.color};" class="mono">${it.symbol}</strong>
        <span>${it.label}</span>
        <span class="badge b-muted">${it.quadrant}</span>
        <span class="mono">近${trailDays}日: ${pathTxt}</span>
        <span class="mono ${(last.x - first.x) >= 0 ? "text-emerald" : "text-crimson"}">ΔRatio ${dx >= 0 ? "+" : ""}${dx}</span>
        <span class="mono ${(last.y - first.y) >= 0 ? "text-emerald" : "text-crimson"}">ΔMom ${dy >= 0 ? "+" : ""}${dy}</span>
      `;
    }

    if (selectedSym) {
      const selObj = slicedItems.find((x) => x.symbol === selectedSym);
      if (selObj) describeItem(selObj);
    }

    container.querySelectorAll(".rrg-node").forEach((node) => {
      node.addEventListener("mouseenter", () => {
        const obj = slicedItems.find((x) => x.symbol === node.dataset.sym);
        describeItem(obj);
      });
      node.addEventListener("click", () => {
        if (typeof opts.onSelect === "function") opts.onSelect(node.dataset.sym);
      });
    });
  }

  return {
    renderStockChart,
    renderEquityCurve,
    renderThemeBarChart,
    renderRRGChart
  };
})();
