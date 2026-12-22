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

  return {
    renderStockChart,
    renderEquityCurve,
    renderThemeBarChart
  };
})();
