/* =========================================================
   Martin Luk Trading Academy — Precision SVG Chart Engine
   All charts render crisp trading-terminal candlesticks,
   EMAs (9/21/50), Anchored VWAP, Volume, and annotations.
   ========================================================= */

window.MartinCharts = (function () {
  const C = {
    bg: "#090e19",
    grid: "#182338",
    axis: "#5c7194",
    up: "#10b981",
    down: "#f43f5e",
    ema9: "#38bdf8",
    ema21: "#a78bfa",
    ema50: "#fb923c",
    sma200: "#64748b",
    avwap: "#f59e0b",
    entry: "#10b981",
    stop: "#f43f5e",
    target: "#34d399",
    text: "#e2e8f0",
    muted: "#94a3b8"
  };

  function polyline(points, stroke, width = 2, dash = "") {
    const pts = points.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    return `<polyline fill="none" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ""} stroke-linecap="round" stroke-linejoin="round" points="${pts}" />`;
  }

  function renderCandles(candles, x0, step, yMap, width = 10) {
    return candles
      .map((c, i) => {
        const x = x0 + i * step;
        const up = c.c >= c.o;
        const color = up ? C.up : C.down;
        const yH = yMap(c.h);
        const yL = yMap(c.l);
        const yO = yMap(c.o);
        const yC = yMap(c.c);
        const top = Math.min(yO, yC);
        const bodyH = Math.max(2.2, Math.abs(yC - yO));
        return `
          <line x1="${x}" y1="${yH}" x2="${x}" y2="${yL}" stroke="${color}" stroke-width="1.6" />
          <rect x="${(x - width / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${width}" height="${bodyH.toFixed(1)}" rx="1.2" fill="${color}" />
        `;
      })
      .join("");
  }

  function renderVolume(candles, x0, step, baseY, maxH, width = 9) {
    const maxV = Math.max(...candles.map((c) => c.v || 10));
    return candles
      .map((c, i) => {
        const x = x0 + i * step;
        const h = ((c.v || 10) / maxV) * maxH;
        const up = c.c >= c.o;
        const fill = up ? "rgba(16,185,129,0.42)" : "rgba(244,63,94,0.42)";
        return `<rect x="${(x - width / 2).toFixed(1)}" y="${(baseY - h).toFixed(1)}" width="${width}" height="${h.toFixed(1)}" rx="1" fill="${fill}" />`;
      })
      .join("");
  }

  function emaSeries(values, period) {
    const k = 2 / (period + 1);
    let ema = values[0];
    return values.map((v, i) => {
      if (i === 0) return v;
      ema = v * k + ema * (1 - k);
      return ema;
    });
  }

  function gridLines(w, h, padL, padR, padT, padB, rows = 5) {
    let out = "";
    for (let i = 0; i <= rows; i++) {
      const y = padT + ((h - padT - padB) * i) / rows;
      out += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="${C.grid}" stroke-width="1" />`;
    }
    return out;
  }

  function tagBox(x, y, text, bg, fg = "#04101c", anchor = "start") {
    const padX = 8;
    const estW = text.length * 7.4 + padX * 2;
    const rx = anchor === "middle" ? x - estW / 2 : anchor === "end" ? x - estW : x;
    return `
      <g>
        <rect x="${rx.toFixed(1)}" y="${(y - 12).toFixed(1)}" width="${estW.toFixed(1)}" height="21" rx="5" fill="${bg}" />
        <text x="${(rx + estW / 2).toFixed(1)}" y="${(y + 2).toFixed(1)}" text-anchor="middle" fill="${fg}" font-size="11" font-weight="700" font-family="sans-serif">${text}</text>
      </g>
    `;
  }

  /* ---------------------------------------------------------
     1. Asymmetry Math Comparison Diagram
     --------------------------------------------------------- */
  function renderAsymmetryDiagram() {
    const w = 780, h = 290;
    // 20-trade sequence illustrating 22% win rate with 6R+ winners vs retail
    const lukTrades = [-1, -1, -1, 5.5, -1, -1, -1, -1, 9.2, -1, -1, -1, 4.8, -1, -1, -1, -1, 16.5, -1, -1];
    const retTrades = [0.6, 0.5, -2.5, 0.7, 0.5, 0.6, -3.2, 0.5, 0.8, -2.8, 0.6, 0.5, -3.0, 0.7, 0.6, -2.4, 0.5, 0.6, -2.9, 0.5];

    let lukCum = [0], retCum = [0];
    lukTrades.forEach((r) => lukCum.push(lukCum[lukCum.length - 1] + r));
    retTrades.forEach((r) => retCum.push(retCum[retCum.length - 1] + r));

    const padL = 55, padR = 30, padT = 36, padB = 42;
    const minY = -8, maxY = 26;
    const xMap = (i) => padL + (i / 20) * (w - padL - padR);
    const yMap = (v) => padT + ((maxY - v) / (maxY - minY)) * (h - padT - padB);

    const lukPts = lukCum.map((v, i) => [xMap(i), yMap(v)]);
    const retPts = retCum.map((v, i) => [xMap(i), yMap(v)]);

    const bars = lukTrades
      .map((r, i) => {
        const x = xMap(i + 0.5);
        const y0 = yMap(0);
        const y1 = yMap(Math.max(-4, Math.min(18, r)));
        const top = Math.min(y0, y1);
        const bh = Math.max(3, Math.abs(y1 - y0));
        return `<rect x="${(x - 6).toFixed(1)}" y="${top.toFixed(1)}" width="12" height="${bh.toFixed(1)}" rx="2" fill="${r > 0 ? "rgba(16,185,129,0.28)" : "rgba(244,63,94,0.25)"}" />`;
      })
      .join("");

    return `
      <div class="chart-frame">
        <div class="chart-header">
          <span class="chart-title">圖 1：為何 22% 勝率依然能一年爆賺 +969.8%？（20 筆模擬累計 R 值曲線）</span>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-swatch" style="background:${C.up}"></span>Martin Luk（20% 勝率，4 贏 16 輸 → +20.0R）</span>
            <span class="legend-item"><span class="legend-swatch" style="background:${C.down}"></span>散戶陷阱（70% 勝率，賺細蝕大 → -8.6R）</span>
          </div>
        </div>
        <div class="chart-svg-wrap">
          <svg viewBox="0 0 ${w} ${h}">
            ${gridLines(w, h, padL, padR, padT, padB, 5)}
            <line x1="${padL}" y1="${yMap(0)}" x2="${w - padR}" y2="${yMap(0)}" stroke="#3b4d6d" stroke-width="1.2" stroke-dasharray="4,4" />
            ${bars}
            ${polyline(retPts, C.down, 2.5, "5,4")}
            ${polyline(lukPts, C.up, 3)}
            <circle cx="${lukPts[20][0]}" cy="${lukPts[20][1]}" r="5" fill="${C.up}" />
            <circle cx="${retPts[20][0]}" cy="${retPts[20][1]}" r="5" fill="${C.down}" />
            ${tagBox(lukPts[20][0] - 10, lukPts[20][1] - 14, "+20.0R (大賺小蝕)", C.up, "#04101c", "end")}
            ${tagBox(retPts[20][0] - 10, retPts[20][1] + 22, "-8.6R (高勝率卻虧損)", C.down, "#fff", "end")}
            ${tagBox(xMap(18), yMap(19), "1 筆 +16.5R 龍頭股抵銷 16 次微止損!", C.amber, "#04101c", "middle")}
            <text x="12" y="${yMap(20)}" fill="${C.muted}" font-size="11">+20R</text>
            <text x="12" y="${yMap(10)}" fill="${C.muted}" font-size="11">+10R</text>
            <text x="20" y="${yMap(0) + 4}" fill="${C.text}" font-size="11">0R</text>
            <text x="14" y="${yMap(-6)}" fill="${C.muted}" font-size="11">-6R</text>
            <text x="${w / 2}" y="${h - 10}" text-anchor="middle" fill="${C.muted}" font-size="11">交易次數（第 1 筆 → 第 20 筆 · 每個紅柱 = -1R 紙割傷 Paper Cut）</text>
          </svg>
        </div>
        <div class="chart-caption">
          <span><strong>核心啟示：</strong>Martin 在 2025 USIC 約 940 筆交易中輸掉約 731 筆（勝率 ~22%），但因為嚴格把平均止損壓在 <strong>1.2%–1.5%</strong>，讓贏家跑出 5R–54R，創造極致正期望值。</span>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     2. Clean Chart Setup (9/21/50 EMA + 200 SMA + AVWAP + Vol)
     --------------------------------------------------------- */
  function renderChartSetupDiagram() {
    const w = 780, h = 340;
    const candles = [
      { o: 42, h: 43.2, l: 41.5, c: 42.8, v: 22 },
      { o: 42.8, h: 44.5, l: 42.4, c: 44.1, v: 26 },
      { o: 44.1, h: 46.2, l: 43.8, c: 45.9, v: 34 },
      { o: 45.9, h: 49.0, l: 45.5, c: 48.6, v: 55 },
      { o: 48.6, h: 52.8, l: 48.2, c: 52.2, v: 74 },
      { o: 52.2, h: 55.6, l: 51.9, c: 55.1, v: 82 },
      { o: 55.1, h: 58.4, l: 54.6, c: 57.6, v: 90 },
      { o: 57.6, h: 59.5, l: 56.2, c: 56.9, v: 64 }, // Base high anchor = idx 7
      { o: 56.9, h: 57.4, l: 54.8, c: 55.2, v: 41 },
      { o: 55.2, h: 55.8, l: 53.5, c: 54.1, v: 30 },
      { o: 54.1, h: 54.8, l: 52.9, c: 53.4, v: 21 },
      { o: 53.4, h: 54.2, l: 52.6, c: 53.8, v: 18 },
      { o: 53.8, h: 55.5, l: 53.3, c: 55.2, v: 39 },
      { o: 55.2, h: 58.6, l: 55.0, c: 58.3, v: 68 },
      { o: 58.3, h: 61.5, l: 58.0, c: 61.1, v: 76 },
      { o: 61.1, h: 63.4, l: 60.4, c: 62.9, v: 65 },
      { o: 62.9, h: 65.8, l: 62.5, c: 65.2, v: 72 },
      { o: 65.2, h: 67.2, l: 64.5, c: 66.8, v: 60 }
    ];
    const padL = 48, padR = 135, padT = 30, padB = 82;
    const step = (w - padL - padR) / candles.length;
    const x0 = padL + step / 2;
    const yMap = (p) => padT + ((70 - p) / (70 - 34)) * (h - padT - padB);

    const closes = candles.map((c) => c.c);
    const e9 = emaSeries(closes, 5).map((v, i) => [x0 + i * step, yMap(v - 0.5)]);
    const e21 = emaSeries(closes, 11).map((v, i) => [x0 + i * step, yMap(v - 2.6)]);
    const e50 = closes.map((_, i) => [x0 + i * step, yMap(40 + i * 0.72)]);
    const s200 = closes.map((_, i) => [x0 + i * step, yMap(35.5 + i * 0.3)]);
    const avwap = candles.slice(7).map((_, idx) => {
      const i = idx + 7;
      const val = [57.8, 56.8, 55.9, 55.1, 54.4, 54.5, 55.4, 56.5, 57.7, 59.1, 60.3][idx];
      return [x0 + i * step, yMap(val)];
    });

    return `
      <div class="chart-frame">
        <div class="chart-header">
          <span class="chart-title">圖 2：Martin Luk 嘅極簡 TradingView 圖表設定（零雜訊原則）</span>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-swatch" style="background:${C.ema9}"></span>9 EMA（短期動能/移動止盈）</span>
            <span class="legend-item"><span class="legend-swatch" style="background:${C.ema21}"></span>21 EMA（主趨勢回調支撐）</span>
            <span class="legend-item"><span class="legend-swatch" style="background:${C.ema50}"></span>50 EMA（機構防守生死線）</span>
            <span class="legend-item"><span class="legend-swatch" style="background:${C.avwap}"></span>Anchored VWAP（機構平均成本）</span>
          </div>
        </div>
        <div class="chart-svg-wrap">
          <svg viewBox="0 0 ${w} ${h}">
            ${gridLines(w, h - 55, padL, padR, padT, 12, 4)}
            ${polyline(s200, C.sma200, 1.5, "5,4")}
            ${polyline(e50, C.ema50, 2.1)}
            ${polyline(e21, C.ema21, 2.2)}
            ${polyline(e9, C.ema9, 2.2)}
            ${polyline(avwap, C.avwap, 2.4, "4,2")}
            ${renderCandles(candles, x0, step, yMap, 11)}
            ${renderVolume(candles, x0, step, h - 16, 48, 10)}
            <circle cx="${x0 + 7 * step}" cy="${yMap(59.5)}" r="5" fill="${C.avwap}" stroke="#fff" stroke-width="1.5" />
            <text x="${x0 + 7 * step}" y="${yMap(59.5) - 10}" text-anchor="middle" fill="${C.avwap}" font-size="11" font-weight="700">★ AVWAP 錨定於波段高點</text>
            <!-- Right labels -->
            <text x="${w - padR + 8}" y="${e9[e9.length - 1][1] + 4}" fill="${C.ema9}" font-size="11" font-weight="700">9 EMA 動能追蹤</text>
            <text x="${w - padR + 8}" y="${avwap[avwap.length - 1][1] + 4}" fill="${C.avwap}" font-size="11" font-weight="700">AVWAP 成本線</text>
            <text x="${w - padR + 8}" y="${e21[e21.length - 1][1] + 4}" fill="${C.ema21}" font-size="11" font-weight="700">21 EMA 回調位</text>
            <text x="${w - padR + 8}" y="${e50[e50.length - 1][1] + 4}" fill="${C.ema50}" font-size="11" font-weight="700">50 EMA 機構線</text>
            <text x="${w - padR + 8}" y="${s200[s200.length - 1][1] + 4}" fill="${C.sma200}" font-size="11">200 SMA 長趨勢</text>
            <text x="${padL + 6}" y="${h - 52}" fill="${C.muted}" font-size="10">成交量 Volume（回調時必須縮量，轉強時放量）</text>
          </svg>
        </div>
        <div class="chart-caption">
          <span><strong>為什麼不用 RSI / MACD / KD？</strong> 滯後震盪指標會在大牛股超買時過早叫你賣出。Martin 只看：<strong>價格結構 + 成交量 + 9/21/50 EMA + AVWAP</strong>。</span>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     3. 5-Layer Top-Down Funnel Diagram
     --------------------------------------------------------- */
  function renderFunnelDiagram() {
    const layers = [
      { n: "L1", title: "大盤環境 (Market Regime)", desc: "QQQ / SPY / IWM 是否企穩 21 EMA？強勢領漲板塊有否擴散？決定今日做多、防守定做空。", w: 720, color: "#38bdf8" },
      { n: "L2", title: "主流熱門主題 (Hot Themes)", desc: "鎖定資金最集中的題材（AI 算力、光通訊、半導體、量子、加密概念等），絕不買冷門死股。", w: 630, color: "#818cf8" },
      { n: "L3", title: "流動性與爆發力篩選 (Liquidity + ADR ≥ 5%)", desc: "高日均成交額（流動性充足減少滑價）+ ADR ≥ 5%（保證有足夠波幅跑出大倍數）。", w: 540, color: "#a78bfa" },
      { n: "L4", title: "相對強勢領袖 (RS Top 2%–10%)", desc: "近 1/3/6 個月升幅領先大市（如 +30% 至 +50%+），處於明確多頭排列。", w: 450, color: "#f59e0b" },
      { n: "L5", title: "日線回調共振 + 1m/5m 精準進場", desc: "人工逐隻睇圖，只揀剛回踩 9/21 EMA + AVWAP 縮量收窄的 3–5 隻焦點股開市執行。", w: 360, color: "#10b981" }
    ];
    const h = 300, cx = 390;
    const rows = layers
      .map((l, i) => {
        const y = 14 + i * 56;
        const x = cx - l.w / 2;
        return `
          <rect x="${x}" y="${y}" width="${l.w}" height="46" rx="10" fill="#10192b" stroke="${l.color}" stroke-width="1.6" />
          <rect x="${x + 8}" y="${y + 9}" width="32" height="28" rx="6" fill="${l.color}" />
          <text x="${x + 24}" y="${y + 28}" text-anchor="middle" fill="#04101c" font-size="12" font-weight="900">${l.n}</text>
          <text x="${x + 50}" y="${y + 21}" fill="#eef3fb" font-size="12.5" font-weight="800">${l.title}</text>
          <text x="${x + 50}" y="${y + 37}" fill="#94a3b8" font-size="10.5">${l.desc}</text>
        `;
      })
      .join("");

    return `
      <div class="chart-frame">
        <div class="chart-header">
          <span class="chart-title">圖 3：Martin Luk 5 層自上而下選股漏斗（從 6,000 隻美股篩出 3–5 隻焦點股）</span>
        </div>
        <div class="chart-svg-wrap">
          <svg viewBox="0 0 780 ${h}">
            ${rows}
          </svg>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     4. Setup A: Core Trend Pullback + AVWAP & 9/21 EMA Confluence (>80% Trades)
     --------------------------------------------------------- */
  function renderPullbackConfluenceChart() {
    const w = 780, h = 365;
    const candles = [
      { o: 30, h: 31.2, l: 29.6, c: 30.8, v: 24 },
      { o: 30.8, h: 33.4, l: 30.5, c: 33.0, v: 42 },
      { o: 33.0, h: 36.8, l: 32.8, c: 36.4, v: 68 },
      { o: 36.4, h: 41.2, l: 36.1, c: 40.6, v: 88 },
      { o: 40.6, h: 44.5, l: 40.2, c: 43.9, v: 95 },
      { o: 43.9, h: 46.8, l: 43.2, c: 45.2, v: 78 }, // idx 5: Swing High / AVWAP anchor
      { o: 45.2, h: 45.6, l: 43.4, c: 43.8, v: 48 }, // Pullback day 1
      { o: 43.8, h: 44.2, l: 42.2, c: 42.5, v: 34 }, // Pullback day 2
      { o: 42.5, h: 43.0, l: 41.2, c: 41.6, v: 23 }, // Pullback day 3
      { o: 41.6, h: 42.2, l: 40.6, c: 41.2, v: 16 }, // Pullback day 4 (Dry up!)
      { o: 41.0, h: 43.4, l: 40.1, c: 43.1, v: 58 }, // idx 10: Flush & Reclaim TRIGGER!
      { o: 43.1, h: 46.0, l: 42.8, c: 45.7, v: 72 },
      { o: 45.7, h: 49.4, l: 45.3, c: 48.9, v: 84 },
      { o: 48.9, h: 52.8, l: 48.4, c: 52.1, v: 79 },
      { o: 52.1, h: 55.6, l: 51.6, c: 55.0, v: 75 },
      { o: 55.0, h: 58.2, l: 54.4, c: 57.5, v: 69 }
    ];
    const padL = 50, padR = 40, padT = 34, padB = 82;
    const step = (w - padL - padR) / candles.length;
    const x0 = padL + step / 2;
    const yMap = (p) => padT + ((61 - p) / (61 - 27)) * (h - padT - padB);

    const closes = candles.map((c) => c.c);
    const e9 = emaSeries(closes, 4.5).map((v, i) => [x0 + i * step, yMap(v - 0.6)]);
    const e21 = emaSeries(closes, 10).map((v, i) => [x0 + i * step, yMap(v - 2.3)]);
    const avwap = candles.slice(5).map((_, idx) => {
      const i = idx + 5;
      const vals = [45.8, 44.8, 43.8, 42.9, 42.1, 42.0, 42.9, 44.3, 46.1, 48.0, 50.1];
      return [x0 + i * step, yMap(vals[idx])];
    });

    const trigX = x0 + 10 * step;
    const entryY = yMap(42.2);
    const stopY = yMap(40.1);
    const t5Y = yMap(52.7);

    return `
      <div class="chart-frame">
        <div class="chart-header">
          <span class="chart-title">圖 4：王牌 Setup A — 強勢股趨勢回調 + 9/21 EMA + AVWAP 三重共振（佔 Martin >80% 交易）</span>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-swatch" style="background:${C.ema9}"></span>9 EMA</span>
            <span class="legend-item"><span class="legend-swatch" style="background:${C.ema21}"></span>21 EMA</span>
            <span class="legend-item"><span class="legend-swatch" style="background:${C.avwap}"></span>波段高點 AVWAP</span>
          </div>
        </div>
        <div class="chart-svg-wrap">
          <svg viewBox="0 0 ${w} ${h}">
            ${gridLines(w, h - 58, padL, padR, padT, 12, 5)}
            <!-- Highlight Confluence Zone -->
            <ellipse cx="${trigX - step * 0.4}" cy="${yMap(41.5)}" rx="44" ry="26" fill="rgba(245,158,11,0.14)" stroke="${C.avwap}" stroke-dasharray="4,3" stroke-width="1.4" />
            ${polyline(e21, C.ema21, 2.2)}
            ${polyline(e9, C.ema9, 2.2)}
            ${polyline(avwap, C.avwap, 2.5, "5,2")}
            ${renderCandles(candles, x0, step, yMap, 13)}
            ${renderVolume(candles, x0, step, h - 18, 48, 12)}

            <!-- Anchor marker -->
            <circle cx="${x0 + 5 * step}" cy="${yMap(46.8)}" r="5" fill="${C.avwap}" stroke="#fff" stroke-width="1.5" />
            <text x="${x0 + 5 * step}" y="${yMap(46.8) - 10}" text-anchor="middle" fill="${C.avwap}" font-size="11" font-weight="700">① 波段高點錨定 AVWAP</text>

            <!-- Pullback callout -->
            <text x="${x0 + 8 * step}" y="${yMap(46.5)}" text-anchor="middle" fill="${C.text}" font-size="11" font-weight="700">② 連續 3–5 日縮量回調</text>
            <text x="${x0 + 8 * step}" y="${h - 46}" text-anchor="middle" fill="${C.amber}" font-size="10.5" font-weight="700">← 成交量明顯萎縮 (Dry-Up)</text>

            <!-- Entry & Stop Lines -->
            <line x1="${trigX - 18}" y1="${entryY}" x2="${w - padR}" y2="${entryY}" stroke="${C.entry}" stroke-width="1.5" stroke-dasharray="4,3" />
            <line x1="${trigX - 18}" y1="${stopY}" x2="${w - padR}" y2="${stopY}" stroke="${C.stop}" stroke-width="1.6" stroke-dasharray="3,3" />
            <line x1="${trigX}" y1="${t5Y}" x2="${w - padR}" y2="${t5Y}" stroke="${C.target}" stroke-width="1.2" stroke-dasharray="6,4" />

            ${tagBox(trigX + 12, entryY - 12, "③ 進場點：收回 AVWAP / 9 EMA ($42.20)", C.entry, "#04101c")}
            ${tagBox(trigX + 12, stopY + 18, "④ 微止損：日內低點下方 ($40.10 · 僅 ~1.5%–2%)", C.stop, "#fff")}
            ${tagBox(w - padR - 6, t5Y - 8, "+5R 減倉 15% 鎖定止損成本", C.amber, "#04101c", "end")}
            <text x="${x0 + 2 * step}" y="${yMap(42.5)}" text-anchor="middle" fill="${C.up}" font-size="11" font-weight="700">前期強勢拉升 +45%</text>
          </svg>
        </div>
        <div class="chart-caption">
          <span><strong>為什麼不追高買在 $46.8？</strong> 追高止損要設在 $40.6（寬達 13%），很難放大倉位；等回調至三重共振位進場，止損壓縮至 1.5%–2%，相同虧損額度下可買入大 6 倍的合理部位，賺取幾何級數 R 倍數。</span>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     5. 3 Intraday 1m/5m Entry Triggers (3 Panels)
     --------------------------------------------------------- */
  function renderIntradayTriggersChart() {
    const w = 780, h = 270;
    return `
      <div class="chart-frame">
        <div class="chart-header">
          <span class="chart-title">圖 5：精準扣扳機 — 日內 1 分鐘 / 5 分鐘三大進場手法（把止損壓縮至 1%–2% 的秘密）</span>
        </div>
        <div class="chart-svg-wrap">
          <svg viewBox="0 0 ${w} ${h}">
            <!-- Panel 1: Opening Flush & Reclaim -->
            <rect x="8" y="8" width="246" height="252" rx="10" fill="#0d1424" stroke="#243454" />
            <text x="20" y="28" fill="${C.cyan}" font-size="12" font-weight="800">手法 1：開盤洗盤收回 (Flush & Reclaim)</text>
            <line x1="20" y1="138" x2="242" y2="138" stroke="${C.avwap}" stroke-width="2" stroke-dasharray="4,3" />
            <text x="195" y="132" fill="${C.avwap}" font-size="10" font-weight="700">AVWAP / 支撐</text>
            <!-- candles -->
            <line x1="48" y1="115" x2="48" y2="155" stroke="${C.down}" stroke-width="1.6" />
            <rect x="43" y="122" width="10" height="25" fill="${C.down}" />
            <line x1="76" y1="142" x2="76" y2="188" stroke="${C.down}" stroke-width="1.6" />
            <rect x="71" y="147" width="10" height="33" fill="${C.down}" />
            <line x1="104" y1="144" x2="104" y2="194" stroke="${C.up}" stroke-width="1.6" />
            <rect x="99" y="152" width="10" height="24" fill="${C.up}" />
            <line x1="132" y1="118" x2="132" y2="154" stroke="${C.up}" stroke-width="1.6" />
            <rect x="127" y="123" width="10" height="26" fill="${C.up}" />
            <line x1="160" y1="92" x2="160" y2="128" stroke="${C.up}" stroke-width="1.6" />
            <rect x="155" y="96" width="10" height="27" fill="${C.up}" />
            <line x1="188" y1="74" x2="188" y2="104" stroke="${C.up}" stroke-width="1.6" />
            <rect x="183" y="79" width="10" height="19" fill="${C.up}" />
            <line x1="88" y1="194" x2="236" y2="194" stroke="${C.stop}" stroke-width="1.4" stroke-dasharray="3,2" />
            <circle cx="132" cy="138" r="5" fill="${C.entry}" stroke="#fff" stroke-width="1.3" />
            <text x="142" y="160" fill="${C.entry}" font-size="10.5" font-weight="700">▲ 收回 AVWAP 買入</text>
            <text x="102" y="210" fill="${C.stop}" font-size="10" font-weight="700">止損設於洗盤針底下方</text>
            <text x="20" y="246" fill="${C.muted}" font-size="10">開市首 15–30 分鐘掃走弱手止損後急拉</text>

            <!-- Panel 2: 5m ORH / Micro Trendline -->
            <rect x="267" y="8" width="246" height="252" rx="10" fill="#0d1424" stroke="#243454" />
            <text x="279" y="28" fill="${C.cyan}" font-size="12" font-weight="800">手法 2：5m 開盤高點 / 微趨勢線</text>
            <line x1="286" y1="95" x2="430" y2="144" stroke="${C.cyan}" stroke-width="1.8" stroke-dasharray="4,3" />
            <line x1="284" y1="126" x2="496" y2="126" stroke="${C.amber}" stroke-width="1.4" stroke-dasharray="3,3" />
            <text x="444" y="120" fill="${C.amber}" font-size="10" font-weight="700">5m ORH</text>
            <!-- candles -->
            <line x1="302" y1="100" x2="302" y2="148" stroke="${C.up}" stroke-width="1.6" />
            <rect x="297" y="108" width="10" height="30" fill="${C.up}" />
            <line x1="330" y1="115" x2="330" y2="152" stroke="${C.down}" stroke-width="1.6" />
            <rect x="325" y="120" width="10" height="24" fill="${C.down}" />
            <line x1="358" y1="126" x2="358" y2="156" stroke="${C.down}" stroke-width="1.6" />
            <rect x="353" y="132" width="10" height="18" fill="${C.down}" />
            <line x1="386" y1="130" x2="386" y2="158" stroke="${C.up}" stroke-width="1.6" />
            <rect x="381" y="135" width="10" height="16" fill="${C.up}" />
            <line x1="414" y1="98" x2="414" y2="140" stroke="${C.up}" stroke-width="1.6" />
            <rect x="409" y="103" width="10" height="31" fill="${C.up}" />
            <line x1="442" y1="74" x2="442" y2="108" stroke="${C.up}" stroke-width="1.6" />
            <rect x="437" y="79" width="10" height="24" fill="${C.up}" />
            <line x1="350" y1="162" x2="494" y2="162" stroke="${C.stop}" stroke-width="1.4" stroke-dasharray="3,2" />
            <circle cx="414" cy="126" r="5" fill="${C.entry}" stroke="#fff" stroke-width="1.3" />
            <text x="408" y="182" text-anchor="middle" fill="${C.stop}" font-size="10" font-weight="700">止損設於日內收窄底下方</text>
            <text x="414" y="90" text-anchor="middle" fill="${C.entry}" font-size="10.5" font-weight="700">突破買入 ▲</text>
            <text x="279" y="246" fill="${C.muted}" font-size="10">越過微下降線與 5m 高點，動能即時確認</text>

            <!-- Panel 3: Inside Day Handle / Sub-50 VCP -->
            <rect x="526" y="8" width="246" height="252" rx="10" fill="#0d1424" stroke="#243454" />
            <text x="538" y="28" fill="${C.cyan}" font-size="12" font-weight="800">手法 3：孕線收窄 (Inside Day Handle)</text>
            <path d="M540 165 Q640 156 760 132" fill="none" stroke="${C.ema50}" stroke-width="2.2" />
            <text x="710" y="156" fill="${C.ema50}" font-size="10" font-weight="700">50 EMA 支撐</text>
            <!-- Big mother bar -->
            <line x1="564" y1="98" x2="564" y2="166" stroke="${C.down}" stroke-width="1.6" />
            <rect x="559" y="106" width="10" height="48" fill="${C.down}" />
            <!-- Tightening inside bars -->
            <line x1="594" y1="112" x2="594" y2="156" stroke="${C.up}" stroke-width="1.6" />
            <rect x="589" y="120" width="10" height="28" fill="${C.up}" />
            <line x1="624" y1="120" x2="624" y2="148" stroke="${C.down}" stroke-width="1.6" />
            <rect x="619" y="125" width="10" height="17" fill="${C.down}" />
            <line x1="654" y1="124" x2="654" y2="141" stroke="${C.up}" stroke-width="1.6" />
            <rect x="649" y="128" width="10" height="10" fill="${C.up}" />
            <!-- Box around inside bar -->
            <rect x="643" y="121" width="22" height="24" fill="none" stroke="${C.amber}" stroke-width="1.5" stroke-dasharray="2,2" />
            <!-- Breakout bar -->
            <line x1="684" y1="84" x2="684" y2="132" stroke="${C.up}" stroke-width="1.6" />
            <rect x="679" y="90" width="10" height="38" fill="${C.up}" />
            <line x1="714" y1="64" x2="714" y2="96" stroke="${C.up}" stroke-width="1.6" />
            <rect x="709" y="68" width="10" height="24" fill="${C.up}" />
            <line x1="642" y1="144" x2="754" y2="144" stroke="${C.stop}" stroke-width="1.4" stroke-dasharray="3,2" />
            <circle cx="684" cy="121" r="5" fill="${C.entry}" stroke="#fff" stroke-width="1.3" />
            <text x="682" y="76" text-anchor="middle" fill="${C.entry}" font-size="10.5" font-weight="700">突破孕線頂買入</text>
            <text x="698" y="180" text-anchor="middle" fill="${C.stop}" font-size="10" font-weight="700">極窄止損：孕線底</text>
            <text x="538" y="246" fill="${C.muted}" font-size="10">波幅逐日收縮 (VCP)，一突破即爆發</text>
          </svg>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     6. Setup B: Episodic Pivot (EP)
     --------------------------------------------------------- */
  function renderEpisodicPivotChart() {
    const w = 780, h = 330;
    const candles = [
      { o: 24, h: 25.1, l: 23.4, c: 24.5, v: 12 },
      { o: 24.5, h: 25.4, l: 23.8, c: 24.1, v: 10 },
      { o: 24.1, h: 24.8, l: 23.2, c: 23.9, v: 11 },
      { o: 23.9, h: 25.0, l: 23.5, c: 24.6, v: 13 },
      { o: 24.6, h: 25.2, l: 23.9, c: 24.4, v: 9 },
      { o: 24.4, h: 25.1, l: 24.0, c: 24.8, v: 11 },
      { o: 24.8, h: 25.3, l: 24.1, c: 24.7, v: 10 },
      // EP GAP DAY!
      { o: 30.2, h: 33.8, l: 29.4, c: 33.4, v: 98 },
      { o: 33.4, h: 35.6, l: 32.6, c: 34.8, v: 62 },
      { o: 34.8, h: 36.2, l: 33.8, c: 34.5, v: 41 },
      { o: 34.5, h: 37.9, l: 34.2, c: 37.4, v: 58 },
      { o: 37.4, h: 41.2, l: 37.0, c: 40.6, v: 67 },
      { o: 40.6, h: 44.5, l: 39.8, c: 43.9, v: 70 },
      { o: 43.9, h: 47.0, l: 43.2, c: 46.2, v: 64 }
    ];
    const padL = 50, padR = 40, padT = 32, padB = 82;
    const step = (w - padL - padR) / candles.length;
    const x0 = padL + step / 2;
    const yMap = (p) => padT + ((50 - p) / (50 - 21)) * (h - padT - padB);
    const epX = x0 + 7 * step;
    const epAvwap = candles.slice(7).map((_, idx) => {
      const i = idx + 7;
      const vals = [31.5, 32.6, 33.3, 34.6, 36.3, 38.2, 40.1];
      return [x0 + i * step, yMap(vals[idx])];
    });

    return `
      <div class="chart-frame">
        <div class="chart-header">
          <span class="chart-title">圖 6：Setup B — 催化劑跳空 Episodic Pivot (EP)（捕捉主升浪起爆點）</span>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-swatch" style="background:${C.avwap}"></span>EP 跳空日 Anchored VWAP</span>
          </div>
        </div>
        <div class="chart-svg-wrap">
          <svg viewBox="0 0 ${w} ${h}">
            ${gridLines(w, h - 58, padL, padR, padT, 12, 4)}
            <!-- Flat base box -->
            <rect x="${x0 - 12}" y="${yMap(25.8)}" width="${step * 6.5}" height="${yMap(22.9) - yMap(25.8)}" fill="rgba(56,189,248,0.08)" stroke="${C.cyan}" stroke-dasharray="4,3" />
            <text x="${x0 + 3 * step}" y="${yMap(26.6)}" text-anchor="middle" fill="${C.cyan}" font-size="11" font-weight="700">長期橫盤築底（無人問津 · 低量）</text>
            <!-- Gap Zone -->
            <rect x="${epX - 24}" y="${yMap(30.2)}" width="48" height="${yMap(25.3) - yMap(30.2)}" fill="rgba(16,185,129,0.12)" />
            <text x="${epX - 30}" y="${yMap(27.5)}" text-anchor="end" fill="${C.up}" font-size="11" font-weight="700">重大財報 / 催化劑跳空 +20% →</text>

            ${polyline(epAvwap, C.avwap, 2.3, "4,2")}
            ${renderCandles(candles, x0, step, yMap, 14)}
            ${renderVolume(candles, x0, step, h - 18, 48, 12)}

            <line x1="${epX - 16}" y1="${yMap(29.4)}" x2="${w - padR}" y2="${yMap(29.4)}" stroke="${C.stop}" stroke-width="1.5" stroke-dasharray="4,3" />
            ${tagBox(epX + 14, yMap(31.4), "開市 1m/5m ORH 進場", C.entry, "#04101c")}
            ${tagBox(epX + 14, yMap(28.0), "止損設於跳空日最低價 (LOD)", C.stop, "#fff")}
            <text x="${epX}" y="${h - 52}" text-anchor="middle" fill="${C.amber}" font-size="10.5" font-weight="800">↑ 5x–10x 機構爆量確認</text>
          </svg>
        </div>
        <div class="chart-caption">
          <span><strong>實戰要點：</strong>跳空幅度夠大（通常 ≥10%）、前期股價未過度透支、開盤成交量數倍於平日。若開市首日極端衝高，Martin 會於衝高時分批先減倉鎖定利潤，餘倉用 EP AVWAP / 9 EMA 追蹤。</span>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     7. Setup C: 50 EMA Breakdown & First Weak Bounce Short
     --------------------------------------------------------- */
  function renderShort50EmaChart() {
    const w = 780, h = 355;
    const candles = [
      { o: 62, h: 66, l: 61, c: 65.5, v: 45 },
      { o: 65.5, h: 72, l: 65, c: 71.2, v: 64 },
      { o: 71.2, h: 79, l: 70.5, c: 78.0, v: 92 }, // Parabolic climax
      { o: 78.0, h: 80.5, l: 73.0, c: 74.0, v: 88 },
      { o: 74.0, h: 75.5, l: 69.2, c: 70.1, v: 70 },
      { o: 70.1, h: 72.0, l: 68.4, c: 69.5, v: 52 },
      // BREAKDOWN BELOW 50 EMA! (idx 6)
      { o: 68.8, h: 69.4, l: 61.5, c: 62.2, v: 96 },
      { o: 62.2, h: 63.0, l: 59.0, c: 60.2, v: 68 },
      // First Weak Relief Rally (idx 8-10, low volume!)
      { o: 60.2, h: 63.4, l: 59.8, c: 62.8, v: 32 },
      { o: 62.8, h: 65.6, l: 62.2, c: 64.9, v: 26 },
      { o: 64.9, h: 66.2, l: 63.4, c: 63.9, v: 24 }, // Rejection at 50 EMA!
      // Flush down!
      { o: 63.9, h: 64.2, l: 57.6, c: 58.1, v: 74 },
      { o: 58.1, h: 58.8, l: 52.4, c: 53.2, v: 81 },
      { o: 53.2, h: 54.0, l: 48.0, c: 48.8, v: 78 },
      { o: 48.8, h: 50.2, l: 44.5, c: 45.4, v: 65 }
    ];
    const padL = 50, padR = 40, padT = 34, padB = 82;
    const step = (w - padL - padR) / candles.length;
    const x0 = padL + step / 2;
    const yMap = (p) => padT + ((84 - p) / (84 - 40)) * (h - padT - padB);

    const e50 = candles.map((_, i) => [x0 + i * step, yMap(64 + Math.sin(i * 0.22) * 3.5 - (i > 7 ? (i - 7) * 0.45 : 0))]);
    const e21 = candles.map((_, i) => [x0 + i * step, yMap([64, 67, 71, 73, 72, 71, 68, 66, 65.5, 65.2, 64.8, 62.5, 59.5, 56, 52.5][i])]);
    const shortX = x0 + 10 * step;

    return `
      <div class="chart-frame">
        <div class="chart-header">
          <span class="chart-title">圖 7：雙向武器 Setup C — 跌破 50 EMA 後首個弱反彈做空（絕不猜頂！）</span>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-swatch" style="background:${C.ema50}"></span>50 EMA（機構防守線變天花板）</span>
            <span class="legend-item"><span class="legend-swatch" style="background:${C.ema21}"></span>21 EMA（上方供給壓制）</span>
          </div>
        </div>
        <div class="chart-svg-wrap">
          <svg viewBox="0 0 ${w} ${h}">
            ${gridLines(w, h - 58, padL, padR, padT, 12, 5)}
            ${polyline(e50, C.ema50, 2.5)}
            ${polyline(e21, C.ema21, 2.0, "4,3")}
            ${renderCandles(candles, x0, step, yMap, 13)}
            ${renderVolume(candles, x0, step, h - 18, 48, 12)}

            <!-- No shorting zone -->
            <rect x="${x0 - 8}" y="${yMap(81)}" width="${step * 3.4}" height="${yMap(62) - yMap(81)}" rx="6" fill="rgba(244,63,94,0.08)" stroke="${C.down}" stroke-dasharray="3,3" />
            <text x="${x0 + step * 1.6}" y="${yMap(82)}" text-anchor="middle" fill="${C.down}" font-size="11" font-weight="800">✗ 嚴禁上升期猜頂做空 (防軋空)</text>

            <!-- Breakdown callout -->
            <circle cx="${x0 + 6 * step}" cy="${yMap(64.5)}" r="6" fill="none" stroke="${C.amber}" stroke-width="2" />
            <text x="${x0 + 6 * step}" y="${yMap(56.5)}" text-anchor="middle" fill="${C.amber}" font-size="11" font-weight="800">① 放量跌破 50 EMA</text>

            <!-- Short Entry & Stop -->
            <line x1="${shortX - 24}" y1="${yMap(66.5)}" x2="${w - padR}" y2="${yMap(66.5)}" stroke="${C.stop}" stroke-width="1.6" stroke-dasharray="3,3" />
            <line x1="${shortX - 10}" y1="${yMap(63.9)}" x2="${w - padR}" y2="${yMap(63.9)}" stroke="${C.down}" stroke-width="1.4" stroke-dasharray="5,3" />
            ${tagBox(shortX + 12, yMap(69.5), "嚴格止損：反彈高點上方 ($66.5)", C.stop, "#fff")}
            ${tagBox(shortX + 12, yMap(61.5), "② 做空觸發：縮量反彈遇 50/21 EMA 受阻", C.amber, "#04101c")}
            <text x="${x0 + 9.5 * step}" y="${h - 46}" text-anchor="middle" fill="${C.cyan}" font-size="10.5" font-weight="700">反彈縮量 = 機構唔接貨</text>
          </svg>
        </div>
        <div class="chart-caption">
          <span><strong>Martin 2026 實戰關鍵：</strong>比起買入會損耗的反向 ETF，他更傾向直接做空<strong>泡沫破裂的領漲股 / 拋物線標的</strong>，但前提必須看到結構破損（失守 50 EMA）與市場廣度轉弱。</span>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     8. Exit & Trailing Stop Lifecycle Chart
     --------------------------------------------------------- */
  function renderExitLifecycleChart() {
    const w = 780, h = 350;
    const candles = [
      { o: 50.0, h: 51.4, l: 49.4, c: 51.2, v: 45 }, // Entry day (idx 0) Entry 50.2, Stop 49.3 (1R = 0.9)
      { o: 51.2, h: 52.8, l: 50.8, c: 52.5, v: 52 },
      { o: 52.5, h: 54.6, l: 52.1, c: 54.2, v: 64 }, // +4.4R -> Trim 15%
      { o: 54.2, h: 55.2, l: 53.4, c: 53.9, v: 36 },
      { o: 53.9, h: 56.1, l: 53.6, c: 55.8, v: 55 }, // 9 EMA > Entry -> Move stop to BE
      { o: 55.8, h: 58.2, l: 55.4, c: 57.8, v: 61 },
      { o: 57.8, h: 59.0, l: 56.8, c: 57.3, v: 42 },
      { o: 57.3, h: 60.4, l: 57.1, c: 60.1, v: 66 },
      { o: 60.1, h: 63.8, l: 59.8, c: 63.2, v: 74 },
      { o: 63.2, h: 68.5, l: 62.9, c: 67.8, v: 95 }, // Parabolic Euphoria trim
      { o: 67.8, h: 69.2, l: 64.0, c: 64.8, v: 82 },
      { o: 64.8, h: 65.5, l: 61.8, c: 62.2, v: 70 }, // Close below 9 EMA -> Full Exit
      { o: 62.2, h: 63.0, l: 58.5, c: 59.0, v: 64 }
    ];
    const padL = 50, padR = 45, padT = 36, padB = 46;
    const step = (w - padL - padR) / candles.length;
    const x0 = padL + step / 2;
    const yMap = (p) => padT + ((72 - p) / (72 - 47)) * (h - padT - padB);

    const closes = candles.map((c) => c.c);
    const e9 = emaSeries(closes, 4.2).map((v, i) => [x0 + i * step, yMap(v - 1.2)]);
    const e21 = emaSeries(closes, 9.5).map((v, i) => [x0 + i * step, yMap(v - 3.6)]);

    return `
      <div class="chart-frame">
        <div class="chart-header">
          <span class="chart-title">圖 8：賣出與移動止盈全流程（如何留住 10R–20R 大贏家？）</span>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-swatch" style="background:${C.ema9}"></span>9 EMA（核心移動止盈線）</span>
            <span class="legend-item"><span class="legend-swatch" style="background:${C.ema21}"></span>21 EMA（強勢大波段緩衝）</span>
          </div>
        </div>
        <div class="chart-svg-wrap">
          <svg viewBox="0 0 ${w} ${h}">
            ${gridLines(w, h, padL, padR, padT, padB, 5)}
            ${polyline(e21, C.ema21, 2.0, "4,3")}
            ${polyline(e9, C.ema9, 2.6)}
            ${renderCandles(candles, x0, step, yMap, 14)}

            <!-- Entry & Initial Stop -->
            <line x1="${x0 - 15}" y1="${yMap(50.2)}" x2="${x0 + 5.5 * step}" y2="${yMap(50.2)}" stroke="${C.entry}" stroke-width="1.3" stroke-dasharray="4,3" />
            <line x1="${x0 - 15}" y1="${yMap(49.3)}" x2="${x0 + 3 * step}" y2="${yMap(49.3)}" stroke="${C.stop}" stroke-width="1.6" stroke-dasharray="3,2" />

            ${tagBox(x0 + 4, yMap(52.4), "① 進場 $50.2 / 止損 $49.3 (-1R)", C.entry, "#04101c")}
            ${tagBox(x0 + 2 * step, yMap(56.8), "② +3R~+5R：只減倉 10–15% (Finance the Stop)", C.amber, "#04101c", "middle")}
            ${tagBox(x0 + 4.5 * step, yMap(50.2) + 18, "③ 9 EMA 高於買入價 → 止損移至保本位", C.cyan, "#04101c", "middle")}
            ${tagBox(x0 + 9 * step, yMap(70.4), "④ 拋物線高潮：逢高分批獲利", C.violet, "#04101c", "middle")}
            ${tagBox(x0 + 11 * step, yMap(57.2), "⑤ 收盤跌破 9 EMA：餘倉全清 (+13R!)", C.down, "#fff", "end")}
          </svg>
        </div>
        <div class="chart-caption">
          <span><strong>Martin 血淚進化：</strong>早期他在 +2R/+3R 賣掉 30%–50%，結果把超級大牛股切碎了。現在他只減倉 <strong>10%–15%</strong> 收回初始風險，保留 <strong>85%+ 核心倉位</strong>沿 9 EMA 騎完全程！</span>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     9. Quiz Unlabeled Scenario Mini-Charts
     --------------------------------------------------------- */
  function renderQuizChart(key) {
    const w = 560, h = 215;
    const padL = 32, padR = 24, padT = 22, padB = 34;

    if (key === "q1_pullback") {
      // Clean pullback to 9/21 EMA + AVWAP with shrinking volume
      const cs = [
        { o: 20, h: 22, l: 19.8, c: 21.8, v: 40 },
        { o: 21.8, h: 25, l: 21.5, c: 24.6, v: 65 },
        { o: 24.6, h: 28.5, l: 24.4, c: 28.1, v: 85 },
        { o: 28.1, h: 30.2, l: 27.6, c: 29.4, v: 90 },
        { o: 29.4, h: 29.7, l: 27.8, c: 28.1, v: 45 },
        { o: 28.1, h: 28.5, l: 26.8, c: 27.1, v: 28 },
        { o: 27.1, h: 27.5, l: 26.2, c: 26.6, v: 18 },
        { o: 26.4, h: 28.2, l: 25.9, c: 28.0, v: 62 }
      ];
      const step = (w - padL - padR) / cs.length;
      const x0 = padL + step / 2;
      const yMap = (p) => padT + ((32 - p) / 14) * (h - padT - padB - 28);
      const e9 = cs.map((c, i) => [x0 + i * step, yMap(c.c - 0.8)]);
      const avwap = cs.slice(3).map((_, idx) => [x0 + (idx + 3) * step, yMap([29.4, 28.6, 27.9, 27.2, 27.3][idx])]);
      return `<svg viewBox="0 0 ${w} ${h}" style="background:${C.bg};border-radius:8px;width:100%">
        ${gridLines(w, h - 32, padL, padR, padT, 10, 4)}
        ${polyline(e9, C.ema9, 2)}
        ${polyline(avwap, C.avwap, 2.2, "4,2")}
        ${renderCandles(cs, x0, step, yMap, 16)}
        ${renderVolume(cs, x0, step, h - 8, 32, 14)}
        <text x="14" y="16" fill="${C.muted}" font-size="11">日線圖 · 藍線=9 EMA · 黃虛線=高點 AVWAP · 剛開盤洗盤後放量收回 AVWAP</text>
      </svg>`;
    }

    if (key === "q2_extended_short") {
      // Parabolic uptrend STILL well above rising 9/21/50 EMA
      const cs = [
        { o: 30, h: 32, l: 29.5, c: 31.8, v: 40 },
        { o: 31.8, h: 35, l: 31.6, c: 34.7, v: 55 },
        { o: 34.7, h: 39, l: 34.5, c: 38.6, v: 70 },
        { o: 38.6, h: 44, l: 38.2, c: 43.4, v: 85 },
        { o: 43.4, h: 49.5, l: 43.0, c: 48.8, v: 95 },
        { o: 48.8, h: 54.0, l: 48.0, c: 53.2, v: 99 }
      ];
      const step = (w - padL - padR) / cs.length;
      const x0 = padL + step / 2;
      const yMap = (p) => padT + ((58 - p) / 32) * (h - padT - padB - 24);
      const e50 = cs.map((_, i) => [x0 + i * step, yMap(28 + i * 1.4)]);
      const e9 = cs.map((c, i) => [x0 + i * step, yMap(c.c - 4.5)]);
      return `<svg viewBox="0 0 ${w} ${h}" style="background:${C.bg};border-radius:8px;width:100%">
        ${gridLines(w, h - 28, padL, padR, padT, 10, 4)}
        ${polyline(e50, C.ema50, 2.2)}
        ${polyline(e9, C.ema9, 2)}
        ${renderCandles(cs, x0, step, yMap, 18)}
        <text x="14" y="16" fill="${C.muted}" font-size="11">日線圖 · 連續 6 支大陽線遠離 9 EMA 及 50 EMA（橘線）· 價格剛創新高</text>
      </svg>`;
    }

    if (key === "q3_short_50ema") {
      // Cracked 50 EMA on heavy vol, weak low-vol bounce into 50 EMA
      const cs = [
        { o: 60, h: 62, l: 58, c: 59, v: 50 },
        { o: 59, h: 59.5, l: 51.5, c: 52.0, v: 98 },
        { o: 52.0, h: 53.0, l: 49.5, c: 50.2, v: 70 },
        { o: 50.2, h: 53.8, l: 50.0, c: 53.4, v: 26 },
        { o: 53.4, h: 56.2, l: 53.0, c: 55.6, v: 21 },
        { o: 55.6, h: 56.8, l: 54.0, c: 54.3, v: 24 }
      ];
      const step = (w - padL - padR) / cs.length;
      const x0 = padL + step / 2;
      const yMap = (p) => padT + ((65 - p) / 20) * (h - padT - padB - 28);
      const e50 = cs.map((_, i) => [x0 + i * step, yMap(57.2 - i * 0.15)]);
      return `<svg viewBox="0 0 ${w} ${h}" style="background:${C.bg};border-radius:8px;width:100%">
        ${gridLines(w, h - 32, padL, padR, padT, 10, 4)}
        ${polyline(e50, C.ema50, 2.5)}
        ${renderCandles(cs, x0, step, yMap, 18)}
        ${renderVolume(cs, x0, step, h - 8, 32, 16)}
        <text x="14" y="16" fill="${C.muted}" font-size="11">日線圖 · 大量跌破 50 EMA (橘線) 後縮量弱反彈至 50 EMA 收出上影陰線</text>
      </svg>`;
    }

    // Default / q4_chase_breakout
    const cs = [
      { o: 40, h: 41.2, l: 39.5, c: 40.8, v: 22 },
      { o: 40.8, h: 41.6, l: 40.2, c: 41.0, v: 20 },
      { o: 41.0, h: 41.8, l: 40.4, c: 41.3, v: 21 },
      { o: 41.3, h: 47.8, l: 41.2, c: 47.5, v: 95 },
      { o: 47.5, h: 52.4, l: 47.2, c: 52.0, v: 98 }
    ];
    const step = (w - padL - padR) / cs.length;
    const x0 = padL + step / 2;
    const yMap = (p) => padT + ((55 - p) / 18) * (h - padT - padB - 24);
    const e9 = cs.map((c, i) => [x0 + i * step, yMap(40.2 + i * 1.4)]);
    return `<svg viewBox="0 0 ${w} ${h}" style="background:${C.bg};border-radius:8px;width:100%">
      ${gridLines(w, h - 28, padL, padR, padT, 10, 4)}
      ${polyline(e9, C.ema9, 2.2)}
      ${renderCandles(cs, x0, step, yMap, 20)}
      <text x="14" y="16" fill="${C.muted}" font-size="11">日線圖 · 突破後已連續大漲 2 日 (+26%)，現價遠離 9 EMA 超過 12%</text>
    </svg>`;
  }

  /* ---------------------------------------------------------
     10. Beginner Reset Diagram (M00: Why Years of Trading Failed vs 1R Ticket)
     --------------------------------------------------------- */
  function renderBeginnerResetDiagram() {
    return `
      <div class="chart-frame">
        <div class="chart-header">
          <span class="chart-title">圖 0：完全新手起跑線 — 點解以前炒咁多年都賺唔到錢？（4 大死胡同 vs 減法系統）</span>
        </div>
        <div class="chart-svg-wrap">
          <svg viewBox="0 0 780 285">
            <!-- Left: Old Failing Habits -->
            <rect x="10" y="12" width="368" height="260" rx="12" fill="#160f19" stroke="#f43f5e" stroke-width="1.5" />
            <text x="194" y="38" text-anchor="middle" fill="#f43f5e" font-size="13.5" font-weight="900">✗ 99% 人嘗試多年失敗嘅 4 大循環</text>

            <rect x="26" y="54" width="336" height="44" rx="8" fill="#211321" stroke="rgba(244,63,94,0.35)" />
            <text x="40" y="73" fill="#ffe4e6" font-size="11.5" font-weight="800">1. 指標堆滿畫面（RSI + MACD + KD + 消息面）</text>
            <text x="40" y="90" fill="#a2b3cc" font-size="10.2">訊號互相打架，最後憑感覺衝動落單</text>

            <rect x="26" y="106" width="336" height="44" rx="8" fill="#211321" stroke="rgba(244,63,94,0.35)" />
            <text x="40" y="125" fill="#ffe4e6" font-size="11.5" font-weight="800">2. 贏少少驚回吐即走，輸大咗死坐唔止損</text>
            <text x="40" y="142" fill="#a2b3cc" font-size="10.2">贏 5 次每次賺 $100，輸 1 次蝕 $800 → 永遠倒輸</text>

            <rect x="26" y="158" width="336" height="44" rx="8" fill="#211321" stroke="rgba(244,63,94,0.35)" />
            <text x="40" y="177" fill="#ffe4e6" font-size="11.5" font-weight="800">3. 連輸 3 鋪就轉策略（換系統無間輪迴）</text>
            <text x="40" y="194" fill="#a2b3cc" font-size="10.2">未夠 50 筆數據就放棄，永遠喺度學新招</text>

            <rect x="26" y="210" width="336" height="44" rx="8" fill="#211321" stroke="rgba(244,63,94,0.35)" />
            <text x="40" y="229" fill="#ffe4e6" font-size="11.5" font-weight="800">4. 追高買入 + 冇計過股數（情緒被金額綁架）</text>
            <text x="40" y="246" fill="#a2b3cc" font-size="10.2">注碼太大手震，少少波動已經嚇到亂斬倉</text>

            <!-- Right: Beginner Reset System -->
            <rect x="402" y="12" width="368" height="260" rx="12" fill="#0d1b1e" stroke="#10b981" stroke-width="1.5" />
            <text x="586" y="38" text-anchor="middle" fill="#10b981" font-size="13.5" font-weight="900">✓ 新手頭 90 日「減法重啟系統」</text>

            <rect x="418" y="54" width="336" height="44" rx="8" fill="#0f2424" stroke="rgba(16,185,129,0.35)" />
            <text x="432" y="73" fill="#d1fae5" font-size="11.5" font-weight="800">1. 只練唯一一招：強勢股回調做多 (Setup A)</text>
            <text x="432" y="90" fill="#a2b3cc" font-size="10.2">暫時忘記做空、期權、槓桿！一招練到極致</text>

            <rect x="418" y="106" width="336" height="44" rx="8" fill="#0f2424" stroke="rgba(16,185,129,0.35)" />
            <text x="432" y="125" fill="#d1fae5" font-size="11.5" font-weight="800">2. 當每筆交易係「買一張 $20 風險門票 (1R)」</text>
            <text x="432" y="142" fill="#a2b3cc" font-size="10.2">落單前已接受最多蝕 $20，錯咗即走完全唔心痛</text>

            <rect x="418" y="158" width="336" height="44" rx="8" fill="#0f2424" stroke="rgba(16,185,129,0.35)" />
            <text x="432" y="177" fill="#d1fae5" font-size="11.5" font-weight="800">3. 賺錢先交俾 9 EMA 決定幾時賣</text>
            <text x="432" y="194" fill="#a2b3cc" font-size="10.2">收盤唔跌破 9 EMA 絕唔手癢賣飛，捉住 5R–10R 大魚</text>

            <rect x="418" y="210" width="336" height="44" rx="8" fill="#0f2424" stroke="rgba(16,185,129,0.35)" />
            <text x="432" y="229" fill="#d1fae5" font-size="11.5" font-weight="800">4. 每日只睇 3–5 隻焦點股，跟足檢核表</text>
            <text x="432" y="246" fill="#a2b3cc" font-size="10.2">系統每日 6PM EST 幫你篩好，告別盲目睇幾百張圖</text>
          </svg>
        </div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     11. Dec 20, 2026 TraderLion (+2,115%) Interview Evolution Diagram
     --------------------------------------------------------- */
  function renderDec2026EvolutionDiagram() {
    return `
      <div class="chart-frame">
        <div class="chart-header">
          <span class="chart-title">圖 9：2026 年 12 月 TraderLion 最新專訪拆解 — Martin Luk 由 +969.8% 到 +2,115% 的 3 大進化</span>
        </div>
        <div class="chart-svg-wrap">
          <svg viewBox="0 0 780 250">
            <!-- Stage 1 -->
            <rect x="14" y="22" width="232" height="206" rx="12" fill="#101829" stroke="#38bdf8" stroke-width="1.6" />
            <rect x="28" y="34" width="96" height="22" rx="11" fill="rgba(56,189,248,0.18)" />
            <text x="76" y="49" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="800">進化 1 · 策略比例</text>
            <text x="28" y="78" fill="#eef3fb" font-size="13" font-weight="900">&gt;80% 回調 + 雙向做空</text>
            <text x="28" y="102" fill="#9fb2ce" font-size="10.5">• 減少追傳統突破（避震盪假突破）</text>
            <text x="28" y="122" fill="#9fb2ce" font-size="10.5">• 做多代表：Dell、Corning 等領袖</text>
            <text x="28" y="142" fill="#9fb2ce" font-size="10.5">• 拋物線做空：1月金/銀、7月半導體</text>
            <text x="28" y="162" fill="#9fb2ce" font-size="10.5">• 10月做空暴漲 8,000%+ 後 SanDisk</text>
            <text x="28" y="196" fill="#10b981" font-size="10.5" font-weight="800">核心：回調提供最窄止損幾何</text>

            <!-- Arrow 1 -->
            <text x="260" y="128" text-anchor="middle" fill="#64748b" font-size="20" font-weight="900">→</text>

            <!-- Stage 2 -->
            <rect x="274" y="22" width="232" height="206" rx="12" fill="#101829" stroke="#f59e0b" stroke-width="1.6" />
            <rect x="288" y="34" width="110" height="22" rx="11" fill="rgba(245,158,11,0.18)" />
            <text x="343" y="49" text-anchor="middle" fill="#f59e0b" font-size="10.5" font-weight="800">進化 2 · 極致微風控</text>
            <text x="288" y="78" fill="#eef3fb" font-size="13" font-weight="900">單筆風險壓至 0.3%</text>
            <text x="288" y="102" fill="#9fb2ce" font-size="10.5">• 由 1% 進一步收緊至 0.3% / 筆</text>
            <text x="288" y="122" fill="#9fb2ce" font-size="10.5">• 連輸 15 次只蝕 ~4.5%，心態如山</text>
            <text x="288" y="142" fill="#9fb2ce" font-size="10.5">• 靠 1m/5m 1%–1.5% 微止損依然可</text>
            <text x="288" y="160" fill="#9fb2ce" font-size="10.5">  配置 20%–30% 有效倉位</text>
            <text x="288" y="196" fill="#f59e0b" font-size="10.5" font-weight="800">核心：活得夠耐先接到 20R 火箭</text>

            <!-- Arrow 2 -->
            <text x="520" y="128" text-anchor="middle" fill="#64748b" font-size="20" font-weight="900">→</text>

            <!-- Stage 3 -->
            <rect x="534" y="22" width="232" height="206" rx="12" fill="#101829" stroke="#10b981" stroke-width="1.6" />
            <rect x="548" y="34" width="116" height="22" rx="11" fill="rgba(16,185,129,0.18)" />
            <text x="606" y="49" text-anchor="middle" fill="#10b981" font-size="10.5" font-weight="800">進化 3 · 防膨脹鎖利</text>
            <text x="548" y="78" fill="#eef3fb" font-size="13" font-weight="900">慢加倉 + 定期出金</text>
            <text x="548" y="102" fill="#9fb2ce" font-size="10.5">• 針對「大賺後紀律鬆懈」血淚教訓</text>
            <text x="548" y="122" fill="#9fb2ce" font-size="10.5">• 加倉速度必須慢過帳戶增長速度</text>
            <text x="548" y="142" fill="#9fb2ce" font-size="10.5">• 大波段大賺後強制抽走部分利潤</text>
            <text x="548" y="162" fill="#9fb2ce" font-size="10.5">• 避免高位重倉回吐清空全年成果</text>
            <text x="548" y="196" fill="#a78bfa" font-size="10.5" font-weight="800">核心：保住盈利比衝高更難更重要</text>
          </svg>
        </div>
      </div>
    `;
  }

  return {
    renderBeginnerResetDiagram,
    renderDec2026EvolutionDiagram,
    renderAsymmetryDiagram,
    renderChartSetupDiagram,
    renderFunnelDiagram,
    renderPullbackConfluenceChart,
    renderIntradayTriggersChart,
    renderEpisodicPivotChart,
    renderShort50EmaChart,
    renderExitLifecycleChart,
    renderQuizChart
  };
})();
