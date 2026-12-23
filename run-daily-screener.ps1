<#
.SYNOPSIS
  Qullamaggie x Martin Luk Daily Stock Screener, Diff Tracker (NEW/KEPT/REMOVED) & Forward Performance Tracker
.DESCRIPTION
  Zero-dependency Windows PowerShell engine using Yahoo Finance public chart API.
  Screens high-beta liquid US stocks for:
    1. LUK_PULLBACK    : Martin Luk Trend Pullback (9/21 EMA + Base High AVWAP Confluence)
    2. QULLA_BREAKOUT  : Kristjan Qullamaggie High-Tight Flag / Surfing 10/20 SMA Breakout
    3. EP_RADAR        : Episodic Pivot (Gap-Up >= 7.5% / Surge >= 10% on >= 2.3x Volume)
    4. LUK_SHORT_50EMA : Martin Luk 50 EMA Breakdown First Weak Bounce Short
  Tracks:
    - Multi-day Watchlist Diff: NEW today, KEPT (consecutive days), and REMOVED (with exact removal reason!)
    - Real Forward Performance (Entry Trigger, Stop Hit, MFE/MAE, R-Multiple, 9 EMA Trail)
#>

param(
  [int]$MaxThreads = 14,
  [int]$SeedBacktestDays = 14,
  [int]$SnapshotLookbackDays = 5,
  [switch]$ResetHistory
)

$ErrorActionPreference = "SilentlyContinue"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DataDir = Join-Path $RootDir "data"
if (!(Test-Path $DataDir)) { New-Item -ItemType Directory -Path $DataDir | Out-Null }

$TickersFile   = Join-Path $RootDir "tickers.txt"
$ThemesFile    = Join-Path $RootDir "themes.json"
$HistoryFile   = Join-Path $DataDir "history.json"
$SnapshotsFile = Join-Path $DataDir "snapshots.json"
$LatestFile    = Join-Path $DataDir "latest.json"
$JsBundle      = Join-Path $DataDir "watchlist-data.js"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Qullamaggie x Martin Luk Daily Momentum Radar Engine v3" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Load tickers + theme tickers + benchmarks
$RawTickers = Get-Content $TickersFile -Encoding UTF8 | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne "" -and -not $_.StartsWith("#") }
$ThemeDefs = @()
$ThemeTickers = @()
if (Test-Path $ThemesFile) {
  $ThemeDefs = Get-Content $ThemesFile -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($td in $ThemeDefs) {
    foreach ($tk in $td.tickers) { $ThemeTickers += $tk.Trim().ToUpper() }
  }
}
$Benchmarks = @("SPY", "QQQ", "IWM")
$RrgSectorDefs = @(
  @{ s="XLK";  n="Technology 科技";              c="#38bdf8" }
  @{ s="XLV";  n="Health Care 醫療";             c="#93c5fd" }
  @{ s="XLF";  n="Financials 金融";              c="#fb923c" }
  @{ s="XLE";  n="Energy 能源";                  c="#f59e0b" }
  @{ s="XLI";  n="Industrials 工業";             c="#22c55e" }
  @{ s="XLB";  n="Materials 原材料";             c="#86efac" }
  @{ s="XLP";  n="Consumer Staples 必需消費";    c="#ef4444" }
  @{ s="XLY";  n="Consumer Disc. 非必需消費";    c="#fb7185" }
  @{ s="XLC";  n="Comm. Services 通訊";          c="#a78bfa" }
  @{ s="XLU";  n="Utilities 公用事業";           c="#b45309" }
  @{ s="XLRE"; n="Real Estate 房地產";           c="#d6a58a" }
  @{ s="SMH";  n="Semiconductors 半導體";        c="#f8fafc" }
  @{ s="IGV";  n="Software 軟件";                c="#f472b6" }
  @{ s="XBI";  n="Biotech 生物科技";             c="#94a3b8" }
  @{ s="GDX";  n="Gold Miners 金礦股";           c="#cbd5e1" }
  @{ s="URA";  n="Uranium / Nuclear 鈾·核能";    c="#a3e635" }
  @{ s="BOTZ"; n="Robotics & AI 機械人·AI";      c="#fde047" }
  @{ s="IBIT"; n="Bitcoin 比特幣";               c="#22d3ee" }
  @{ s="QTUM"; n="Quantum Computing 量子運算";   c="#67e8f9" }
)
$RrgTickers = $RrgSectorDefs | ForEach-Object { $_.s }
$AllTickers = ($Benchmarks + $RrgTickers + $RawTickers + $ThemeTickers) | Select-Object -Unique
Write-Host "[1/8] Fetching daily OHLCV for $($AllTickers.Count) symbols (incl. 19 RRG ETFs & $($ThemeDefs.Count) Themes)..." -ForegroundColor Yellow

# 2. Parallel fetch via RunspacePool
$FetchScript = {
  param($Symbol)
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  $url = "https://query1.finance.yahoo.com/v8/finance/chart/${Symbol}?range=9mo&interval=1d"
  try {
    $wc = New-Object System.Net.WebClient
    $wc.Headers.Add("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
    $jsonText = $wc.DownloadString($url)
    $obj = $jsonText | ConvertFrom-Json
    $res = $obj.chart.result[0]
    if ($null -eq $res -or $null -eq $res.timestamp) { return $null }

    $ts = $res.timestamp
    $q  = $res.indicators.quote[0]
    $metaPrice = $(if ($null -ne $res.meta -and $null -ne $res.meta.regularMarketPrice) { [double]$res.meta.regularMarketPrice } else { 0.0 })
    $bars = New-Object System.Collections.ArrayList
    for ($i = 0; $i -lt $ts.Count; $i++) {
      $o = $q.open[$i]; $h = $q.high[$i]; $l = $q.low[$i]; $c = $q.close[$i]; $v = $q.volume[$i]
      # Yahoo Finance often leaves the final bar's close as null at 6PM EST while meta.regularMarketPrice has the exact close!
      if ($i -eq ($ts.Count - 1) -and $null -eq $c -and $metaPrice -gt 0) {
        $c = $metaPrice
        if ($null -eq $o) { $o = $c }
        if ($null -eq $h -or [double]$h -lt $c) { $h = $c }
        if ($null -eq $l -or [double]$l -gt $c) { $l = $c }
      }
      if ($null -eq $o -or $null -eq $h -or $null -eq $l -or $null -eq $c -or [double]$c -le 0) { continue }
      $dt = [DateTimeOffset]::FromUnixTimeSeconds([long]$ts[$i]).ToOffset([TimeSpan]::FromHours(-5)).ToString("yyyy-MM-dd")
      [void]$bars.Add([PSCustomObject]@{
        d = $dt
        o = [math]::Round([double]$o, 2)
        h = [math]::Round([double]$h, 2)
        l = [math]::Round([double]$l, 2)
        c = [math]::Round([double]$c, 2)
        v = [long]($(if ($null -eq $v) { 0 } else { $v }))
      })
    }
    if ($bars.Count -lt 65) { return $null }
    return [PSCustomObject]@{
      symbol = $Symbol
      name   = $(if ($res.meta.shortName) { $res.meta.shortName } else { $Symbol })
      bars   = $bars.ToArray()
    }
  } catch {
    return $null
  }
}

$Pool = [runspacefactory]::CreateRunspacePool(1, $MaxThreads)
$Pool.Open()
$Jobs = @()
foreach ($sym in $AllTickers) {
  $ps = [powershell]::Create().AddScript($FetchScript).AddArgument($sym)
  $ps.RunspacePool = $Pool
  $Jobs += [PSCustomObject]@{ Symbol = $sym; PS = $ps; Handle = $ps.BeginInvoke() }
}

$StockMap = @{}
foreach ($j in $Jobs) {
  $res = $j.PS.EndInvoke($j.Handle)
  $j.PS.Dispose()
  if ($null -ne $res -and $res.Count -gt 0) {
    $item = $res[0]
    if ($null -ne $item -and $item.symbol) { $StockMap[$item.symbol] = $item }
  }
}
$Pool.Close()
$Pool.Dispose()

Write-Host "[2/6] Loaded $($StockMap.Count) / $($AllTickers.Count) symbols cleanly." -ForegroundColor Green
if ($StockMap.Count -lt 10) {
  Write-Error "Too few symbols fetched ($($StockMap.Count)). Check internet connection."
  exit 1
}

# 3. Indicators
function Compute-Indicators {
  param($Bars)
  $n = $Bars.Count
  $ema9  = New-Object double[] $n
  $ema21 = New-Object double[] $n
  $ema50 = New-Object double[] $n
  $sma10 = New-Object double[] $n
  $sma20 = New-Object double[] $n
  $sma50 = New-Object double[] $n
  $sma200 = New-Object double[] $n
  $adr20 = New-Object double[] $n
  $avgVol20 = New-Object double[] $n

  $k9 = 2.0 / 10.0; $k21 = 2.0 / 22.0; $k50 = 2.0 / 51.0
  $ema9[0] = $Bars[0].c; $ema21[0] = $Bars[0].c; $ema50[0] = $Bars[0].c

  for ($i = 0; $i -lt $n; $i++) {
    $c = $Bars[$i].c
    if ($i -gt 0) {
      $ema9[$i]  = $c * $k9  + $ema9[$i-1]  * (1.0 - $k9)
      $ema21[$i] = $c * $k21 + $ema21[$i-1] * (1.0 - $k21)
      $ema50[$i] = $c * $k50 + $ema50[$i-1] * (1.0 - $k50)
    }
    if ($i -ge 9) {
      $s = 0.0; for ($j = $i - 9; $j -le $i; $j++) { $s += $Bars[$j].c }; $sma10[$i] = $s / 10.0
    } else { $sma10[$i] = $c }

    if ($i -ge 19) {
      $sc = 0.0; $sa = 0.0; $sv = 0.0
      for ($j = $i - 19; $j -le $i; $j++) {
        $sc += $Bars[$j].c
        $sa += (($Bars[$j].h / [math]::Max(0.01, $Bars[$j].l)) - 1.0) * 100.0
        $sv += $Bars[$j].v
      }
      $sma20[$i] = $sc / 20.0
      $adr20[$i] = $sa / 20.0
      $avgVol20[$i] = $sv / 20.0
    } else {
      $sma20[$i] = $c; $adr20[$i] = 3.0; $avgVol20[$i] = $Bars[$i].v
    }

    if ($i -ge 49) {
      $s50 = 0.0; for ($j = $i - 49; $j -le $i; $j++) { $s50 += $Bars[$j].c }; $sma50[$i] = $s50 / 50.0
    } else { $sma50[$i] = $ema50[$i] }

    $w200 = [math]::Min($i + 1, 200)
    if ($i -ge 120) {
      $s2 = 0.0; for ($j = $i - $w200 + 1; $j -le $i; $j++) { $s2 += $Bars[$j].c }; $sma200[$i] = $s2 / $w200
    } else { $sma200[$i] = $ema50[$i] }
  }

  return [PSCustomObject]@{
    ema9 = $ema9; ema21 = $ema21; ema50 = $ema50
    sma10 = $sma10; sma20 = $sma20; sma50 = $sma50; sma200 = $sma200
    adr20 = $adr20; avgVol20 = $avgVol20
  }
}

function Compute-AnchorVwap {
  param($Bars, [int]$EndIdx, [int]$Lookback = 25)
  $start = [math]::Max(0, $EndIdx - $Lookback)
  $hiIdx = $start
  $hiVal = -1.0
  for ($i = $start; $i -le $EndIdx; $i++) {
    if ($Bars[$i].h -gt $hiVal) { $hiVal = $Bars[$i].h; $hiIdx = $i }
  }
  $cumPV = 0.0; $cumV = 0.0
  for ($i = $hiIdx; $i -le $EndIdx; $i++) {
    $tp = ($Bars[$i].h + $Bars[$i].l + $Bars[$i].c) / 3.0
    $vol = [math]::Max(1.0, [double]$Bars[$i].v)
    $cumPV += $tp * $vol
    $cumV  += $vol
  }
  return [PSCustomObject]@{
    anchorIdx  = $hiIdx
    anchorDate = $Bars[$hiIdx].d
    anchorHigh = $hiVal
    avwap      = [math]::Round($cumPV / [math]::Max(1.0, $cumV), 2)
  }
}

$IndMap = @{}
foreach ($kv in $StockMap.GetEnumerator()) {
  $IndMap[$kv.Key] = Compute-Indicators -Bars $kv.Value.bars
}

$RefKey = $(if ($StockMap.ContainsKey("QQQ")) { "QQQ" } elseif ($StockMap.ContainsKey("SPY")) { "SPY" } else { ($StockMap.Keys | Select-Object -First 1) })
$RefBars = $StockMap[$RefKey].bars
$LatestDate = $RefBars[$RefBars.Count - 1].d
Write-Host "[3/6] Latest US Market Date: $LatestDate (via $RefKey)" -ForegroundColor Cyan

# Market Regime
$RegimeIndices = @()
foreach ($bSym in $Benchmarks) {
  if (!$StockMap.ContainsKey($bSym)) { continue }
  $bBars = $StockMap[$bSym].bars
  $bInd  = $IndMap[$bSym]
  $idx   = $bBars.Count - 1
  $cur   = $bBars[$idx]; $prev = $bBars[$idx - 1]
  $RegimeIndices += [PSCustomObject]@{
    symbol  = $bSym
    close   = $cur.c
    chgPct  = [math]::Round((($cur.c - $prev.c) / $prev.c) * 100.0, 2)
    ema9    = [math]::Round($bInd.ema9[$idx], 2)
    ema21   = [math]::Round($bInd.ema21[$idx], 2)
    ema50   = [math]::Round($bInd.ema50[$idx], 2)
    above9  = ($cur.c -gt $bInd.ema9[$idx])
    above21 = ($cur.c -gt $bInd.ema21[$idx])
    above50 = ($cur.c -gt $bInd.ema50[$idx])
  }
}

$qqqStat = $RegimeIndices | Where-Object { $_.symbol -eq "QQQ" } | Select-Object -First 1
$RegimeStatus = "YELLOW"
$RegimeLabel  = "震盪謹慎 (Selective A+ Only)"
$RegimeAdvice = "QQQ 處於均線交錯震盪區，建議單筆風險收縮至 0.25%–0.3%，只做最高共振 A+ 形態。"
if ($null -ne $qqqStat) {
  if ($qqqStat.above9 -and $qqqStat.above21 -and $qqqStat.above50) {
    $RegimeStatus = "GREEN"
    $RegimeLabel  = "牛市進攻 (Risk-On · Focus Longs)"
    $RegimeAdvice = "QQQ 企穩 9/21/50 EMA 多頭排列，主力操作 Martin Luk 回調共振、Qullamaggie 突破及 EP 跳空！"
  } elseif (-not $qqqStat.above21 -and -not $qqqStat.above50) {
    $RegimeStatus = "RED"
    $RegimeLabel  = "熊市防禦 (Risk-Off · Cash or 50 EMA Shorts)"
    $RegimeAdvice = "QQQ 失守 21 及 50 EMA，新手應維持高現金防守，進階者可留意 Martin Luk 50 EMA 破位做空清單。"
  }
}

# 4. Core Screener Function
function Scan-AsOfDate {
  param([string]$TargetDate)

  $Snapshots = @()
  foreach ($sym in $StockMap.Keys) {
    if ($Benchmarks -contains $sym) { continue }
    $bars = $StockMap[$sym].bars
    $ind  = $IndMap[$sym]

    $idx = -1
    for ($i = $bars.Count - 1; $i -ge [math]::Max(0, $bars.Count - 40); $i--) {
      if ($bars[$i].d -eq $TargetDate) { $idx = $i; break }
    }
    if ($idx -lt 65) { continue }

    $c = $bars[$idx].c
    $avgVol = $ind.avgVol20[$idx]
    $dollarVol = $c * $avgVol
    $adr = $ind.adr20[$idx]
    if ($c -lt 10.0 -or $avgVol -lt 450000 -or $dollarVol -lt 12000000) { continue }

    $r1m = (($c / $bars[$idx - 21].c) - 1.0) * 100.0
    $r3m = (($c / $bars[$idx - 63].c) - 1.0) * 100.0
    $r6m = (($c / $bars[[math]::Max(0, $idx - 126)].c) - 1.0) * 100.0
    $rsRaw = 0.40 * $r1m + 0.35 * $r3m + 0.25 * $r6m

    $Snapshots += [PSCustomObject]@{
      symbol = $sym; name = $StockMap[$sym].name; idx = $idx; bars = $bars; ind = $ind
      c = $c; adr = $adr; avgVol = $avgVol; r1m = $r1m; r3m = $r3m; rsRaw = $rsRaw
    }
  }
  if ($Snapshots.Count -lt 5) { return @() }

  $SortedRS = $Snapshots | Sort-Object rsRaw
  $RsRankMap = @{}
  for ($i = 0; $i -lt $SortedRS.Count; $i++) {
    $RsRankMap[$SortedRS[$i].symbol] = [math]::Max(1, [math]::Min(99, [int][math]::Round((($i + 1) / [double]$SortedRS.Count) * 99)))
  }

  $Picks = @()
  foreach ($s in $Snapshots) {
    $idx = $s.idx; $bars = $s.bars; $ind = $s.ind
    $cur = $bars[$idx]; $prev = $bars[$idx - 1]; $rs = $RsRankMap[$s.symbol]
    $e9 = $ind.ema9[$idx]; $e21 = $ind.ema21[$idx]; $e50 = $ind.ema50[$idx]
    $s10 = $ind.sma10[$idx]; $s20 = $ind.sma20[$idx]
    $adr = $s.adr; $avgV = $s.avgVol

    $avInfo = Compute-AnchorVwap -Bars $bars -EndIdx $idx -Lookback 25
    $avwap = $avInfo.avwap; $hi25 = $avInfo.anchorHigh
    $distHi = (($hi25 - $cur.c) / [math]::Max(0.01, $hi25)) * 100.0

    $v3 = ($bars[$idx].v + $bars[$idx-1].v + $bars[$idx-2].v) / 3.0
    $volRatio3 = $v3 / [math]::Max(1.0, $avgV)
    $todayVolRatio = $cur.v / [math]::Max(1.0, $avgV)

    $todayRangePct = (($cur.h - $cur.l) / [math]::Max(0.01, $cur.c)) * 100.0
    $isInsideDay = ($cur.h -le $prev.h * 1.003) -and ($cur.l -ge $prev.l * 0.997)
    $r5 = 0.0; for ($k = $idx - 4; $k -le $idx; $k++) { $r5 += (($bars[$k].h - $bars[$k].l) / $bars[$k].c) * 100.0 }
    $contractionRatio = ($r5 / 5.0) / [math]::Max(0.1, $adr)

    $distE9 = [math]::Abs(($cur.c - $e9) / $e9) * 100.0
    $distE21 = [math]::Abs(($cur.c - $e21) / $e21) * 100.0
    $distAvwap = [math]::Abs(($cur.c - $avwap) / [math]::Max(0.01, $avwap)) * 100.0
    $dayChgPct = (($cur.c - $prev.c) / $prev.c) * 100.0
    $gapPct = (($cur.o - $prev.c) / $prev.c) * 100.0
    $closePos = ($cur.c - $cur.l) / [math]::Max(0.01, ($cur.h - $cur.l))

    # A: EPISODIC PIVOT
    if (($gapPct -ge 7.5 -or $dayChgPct -ge 10.0) -and ($todayVolRatio -ge 2.3) -and ($closePos -ge 0.50) -and ($cur.c -gt $e50)) {
      $entry = [math]::Round($cur.h * 1.001, 2); $stop = [math]::Round($cur.l * 0.998, 2)
      $stopPct = [math]::Round((($entry - $stop) / $entry) * 100.0, 2)
      if ($stopPct -gt 1.0 -and $stopPct -le 12.0) {
        $score = [math]::Min(99, [int][math]::Round(65 + [math]::Min(18, $todayVolRatio * 4) + [math]::Min(14, $dayChgPct * 0.8)))
        $Picks += [PSCustomObject]@{
          symbol = $s.symbol; name = $s.name; strategy = "EP_RADAR"; side = "LONG"
          score = $score; close = $cur.c; chgPct = [math]::Round($dayChgPct, 2)
          adr = [math]::Round($adr, 2); rs = $rs; r1m = [math]::Round($s.r1m, 1); r3m = [math]::Round($s.r3m, 1)
          ema9 = [math]::Round($e9, 2); ema21 = [math]::Round($e21, 2); ema50 = [math]::Round($e50, 2); avwap = $avwap
          entry = $entry; stop = $stop; stopPct = $stopPct; volRatio = [math]::Round($todayVolRatio, 2); isInsideDay = $isInsideDay
          reason = "催化劑跳空/急升 +$([math]::Round($dayChgPct,1))%，成交量放大 $([math]::Round($todayVolRatio,1))x 機構掃貨，收於當日高檔。"
        }
        continue
      }
    }

    # B: MARTIN LUK PULLBACK CONFLUENCE
    $nearSupport = ($distE9 -le 3.0) -or ($distE21 -le 3.2) -or ($distAvwap -le 3.0)
    $healthyPullback = ($distHi -ge 2.5 -and $distHi -le 18.5) -and ($cur.c -gt $e50) -and ($e21 -gt $e50)
    if (($adr -ge 4.2) -and ($rs -ge 62) -and $healthyPullback -and $nearSupport -and ($volRatio3 -le 1.05 -or $isInsideDay -or $contractionRatio -le 0.90)) {
      $entry = [math]::Round($cur.h * 1.001, 2); $stop = [math]::Round($cur.l * 0.998, 2)
      $stopPct = [math]::Round((($entry - $stop) / $entry) * 100.0, 2)
      if ($stopPct -ge 0.8 -and $stopPct -le 6.5) {
        $confCount = 0; $tags = @()
        if ($distE9 -le 2.8) { $confCount++; $tags += "9 EMA" }
        if ($distE21 -le 3.0) { $confCount++; $tags += "21 EMA" }
        if ($distAvwap -le 2.8) { $confCount++; $tags += "高點 AVWAP" }
        $score = [math]::Min(99, [int][math]::Round(58 + ($rs * 0.22) + ($confCount * 6) + $(if ($isInsideDay) { 7 } else { 0 }) + $(if ($volRatio3 -lt 0.85) { 6 } else { 0 }) + $(if ($stopPct -le 3.5) { 5 } else { 0 })))
        $extra = $(if ($isInsideDay) { "，出現 Inside Day 孕線收窄" } elseif ($volRatio3 -lt 0.85) { "，近3日縮量 $([math]::Round($volRatio3,2))x" } else { "" })
        $Picks += [PSCustomObject]@{
          symbol = $s.symbol; name = $s.name; strategy = "LUK_PULLBACK"; side = "LONG"
          score = $score; close = $cur.c; chgPct = [math]::Round($dayChgPct, 2)
          adr = [math]::Round($adr, 2); rs = $rs; r1m = [math]::Round($s.r1m, 1); r3m = [math]::Round($s.r3m, 1)
          ema9 = [math]::Round($e9, 2); ema21 = [math]::Round($e21, 2); ema50 = [math]::Round($e50, 2); avwap = $avwap
          entry = $entry; stop = $stop; stopPct = $stopPct; volRatio = [math]::Round($volRatio3, 2); isInsideDay = $isInsideDay
          reason = "強勢股(RS $rs)回調距高點 -$([math]::Round($distHi,1))%，踩正 $($tags -join ' + ') 共振區$extra。"
        }
        continue
      }
    }

    # C: QULLAMAGGIE HIGH-TIGHT FLAG / BREAKOUT
    $surfingMA = ($cur.c -ge $s10 * 0.985) -and ($cur.c -ge $s20 * 0.99) -and ($s10 -ge $s20 * 0.995) -and ($cur.c -gt $e50)
    $strongPrior = ($s.r1m -ge 15.0 -or $s.r3m -ge 30.0) -and ($rs -ge 70)
    $tightNearHigh = ($distHi -le 7.5) -and ($contractionRatio -le 0.88 -or $isInsideDay -or $todayRangePct -le $adr * 0.85)
    if (($adr -ge 4.5) -and $strongPrior -and $surfingMA -and $tightNearHigh) {
      $hi5 = $cur.h; for ($k = $idx - 4; $k -le $idx; $k++) { if ($bars[$k].h -gt $hi5) { $hi5 = $bars[$k].h } }
      $entry = [math]::Round($hi5 * 1.001, 2)
      $stop  = [math]::Round([math]::Max($cur.l * 0.997, $entry * (1.0 - [math]::Min(0.06, ($adr / 100.0)))), 2)
      $stopPct = [math]::Round((($entry - $stop) / $entry) * 100.0, 2)
      if ($stopPct -ge 1.0 -and $stopPct -le 6.5) {
        $score = [math]::Min(99, [int][math]::Round(56 + ($rs * 0.25) + $(if ($isInsideDay) { 7 } else { 0 }) + $(if ($contractionRatio -lt 0.78) { 8 } else { 3 }) + $(if ($distHi -le 4.0) { 6 } else { 2 })))
        $Picks += [PSCustomObject]@{
          symbol = $s.symbol; name = $s.name; strategy = "QULLA_BREAKOUT"; side = "LONG"
          score = $score; close = $cur.c; chgPct = [math]::Round($dayChgPct, 2)
          adr = [math]::Round($adr, 2); rs = $rs; r1m = [math]::Round($s.r1m, 1); r3m = [math]::Round($s.r3m, 1)
          ema9 = [math]::Round($e9, 2); ema21 = [math]::Round($e21, 2); ema50 = [math]::Round($e50, 2); avwap = $avwap
          entry = $entry; stop = $stop; stopPct = $stopPct; volRatio = [math]::Round($volRatio3, 2); isInsideDay = $isInsideDay
          reason = "沿 10/20 SMA 緊密橫盤蓄勢（RS $rs，3M +$([math]::Round($s.r3m,0))%），波幅收縮至平日 $([math]::Round($contractionRatio*100,0))%，貼近突破位。"
        }
        continue
      }
    }

    # D: MARTIN LUK 50 EMA BREAKDOWN SHORT
    $hi60 = 0.0; for ($k = $idx - 59; $k -le $idx; $k++) { if ($bars[$k].h -gt $hi60) { $hi60 = $bars[$k].h } }
    $off60 = (($hi60 - $cur.c) / [math]::Max(0.01, $hi60)) * 100.0
    $below50 = ($cur.c -lt $e50) -and ($cur.c -ge $e50 * 0.93)
    $wasAbove50 = ($bars[$idx - 12].c -gt $ind.ema50[$idx - 12]) -or ($bars[$idx - 20].c -gt $ind.ema50[$idx - 20])
    $weakBounce = ($volRatio3 -le 0.98) -and ($cur.h -ge $e21 * 0.98 -or $cur.h -ge $e50 * 0.985) -and ($closePos -le 0.58)
    if (($adr -ge 4.5) -and ($off60 -ge 12.0) -and $below50 -and $wasAbove50 -and $weakBounce) {
      $entry = [math]::Round($cur.l * 0.999, 2); $stop = [math]::Round($cur.h * 1.003, 2)
      $stopPct = [math]::Round((($stop - $entry) / $entry) * 100.0, 2)
      if ($stopPct -ge 1.0 -and $stopPct -le 6.5) {
        $score = [math]::Min(95, [int][math]::Round(60 + [math]::Min(15, $off60 * 0.5) + $(if ($volRatio3 -lt 0.80) { 8 } else { 3 }) + $(if ($closePos -lt 0.35) { 7 } else { 2 })))
        $Picks += [PSCustomObject]@{
          symbol = $s.symbol; name = $s.name; strategy = "LUK_SHORT_50EMA"; side = "SHORT"
          score = $score; close = $cur.c; chgPct = [math]::Round($dayChgPct, 2)
          adr = [math]::Round($adr, 2); rs = $rs; r1m = [math]::Round($s.r1m, 1); r3m = [math]::Round($s.r3m, 1)
          ema9 = [math]::Round($e9, 2); ema21 = [math]::Round($e21, 2); ema50 = [math]::Round($e50, 2); avwap = $avwap
          entry = $entry; stop = $stop; stopPct = $stopPct; volRatio = [math]::Round($volRatio3, 2); isInsideDay = $isInsideDay
          reason = "早前高波幅股已跌破 50 EMA（由60日高點回落 -$([math]::Round($off60,0))%），現縮量弱反彈遇 21/50 EMA 壓制受阻。"
        }
      }
    }
  }

  $Filtered = @()
  foreach ($strat in @("LUK_PULLBACK", "QULLA_BREAKOUT", "EP_RADAR", "LUK_SHORT_50EMA")) {
    $Filtered += ($Picks | Where-Object { $_.strategy -eq $strat } | Sort-Object score -Descending | Select-Object -First 8)
  }
  return ($Filtered | Sort-Object score -Descending)
}

# 5. Multi-Day Watchlist Diff Tracking (NEW / KEPT / REMOVED)
Write-Host "[4/6] Building multi-day Watchlist snapshots (NEW / KEPT / REMOVED)..." -ForegroundColor Yellow

$SnapMap = @{}
if ((Test-Path $SnapshotsFile) -and (-not $ResetHistory)) {
  try {
    $loadedSnaps = Get-Content $SnapshotsFile -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($null -ne $loadedSnaps) {
      foreach ($sn in $loadedSnaps) { $SnapMap[$sn.date] = $sn.picks }
    }
  } catch {}
}

# Ensure past N trading days have real snapshots so NEW / KEPT / REMOVED works immediately!
$recentStart = [math]::Max(65, $RefBars.Count - 1 - $SnapshotLookbackDays)
$RecentDates = @()
for ($ri = $recentStart; $ri -lt $RefBars.Count; $ri++) {
  $dStr = $RefBars[$ri].d
  $RecentDates += $dStr
  if ((-not $SnapMap.ContainsKey($dStr)) -or ($dStr -eq $LatestDate)) {
    $dp = Scan-AsOfDate -TargetDate $dStr
    $slim = @()
    foreach ($x in $dp) {
      $slim += [PSCustomObject]@{
        symbol = $x.symbol; name = $x.name; strategy = $x.strategy; side = $x.side
        score = $x.score; close = $x.close; entry = $x.entry; stop = $x.stop; stopPct = $x.stopPct
      }
    }
    $SnapMap[$dStr] = $slim
  }
}

# Persist latest 12 trading days of snapshots
$AllSnapDates = $SnapMap.Keys | Sort-Object | Select-Object -Last 12
$SnapArray = @()
foreach ($sd in $AllSnapDates) {
  $SnapArray += [PSCustomObject]@{ date = $sd; picks = $SnapMap[$sd] }
}
$SnapArray | ConvertTo-Json -Depth 5 | Set-Content -Path $SnapshotsFile -Encoding UTF8

# Compute Today's Picks & Diff against previous days
$TodayPicks = Scan-AsOfDate -TargetDate $LatestDate
$TodaySymSet = @{}
foreach ($p in $TodayPicks) { $TodaySymSet[$p.symbol] = $true }

$PriorDates = $RecentDates | Where-Object { $_ -ne $LatestDate } | Sort-Object
$YesterdayDate = $(if ($PriorDates.Count -gt 0) { $PriorDates[$PriorDates.Count - 1] } else { $null })
$YesterdaySymSet = @{}
if ($null -ne $YesterdayDate -and $SnapMap.ContainsKey($YesterdayDate)) {
  foreach ($yp in $SnapMap[$YesterdayDate]) { $YesterdaySymSet[$yp.symbol] = $true }
}

# Annotate Today's picks with NEW vs KEPT + consecutive days + firstSeenDate
$TodayAnnotated = @()
foreach ($p in $TodayPicks) {
  $isKept = $YesterdaySymSet.ContainsKey($p.symbol)
  $daysOn = 1
  $firstSeen = $LatestDate
  $firstPrice = $p.close

  # Walk backwards through prior dates to count streak / recent days
  for ($pi = $PriorDates.Count - 1; $pi -ge 0; $pi--) {
    $pd = $PriorDates[$pi]
    $match = $SnapMap[$pd] | Where-Object { $_.symbol -eq $p.symbol } | Select-Object -First 1
    if ($null -ne $match) {
      $daysOn++
      $firstSeen = $pd
      $firstPrice = [double]$match.close
    } else {
      break
    }
  }
  $chgSinceFirst = [math]::Round((($p.close - $firstPrice) / [math]::Max(0.01, $firstPrice)) * 100.0, 2)

  $p | Add-Member -NotePropertyName "listStatus" -NotePropertyValue $(if ($isKept) { "KEPT" } else { "NEW" }) -Force
  $p | Add-Member -NotePropertyName "daysOnList" -NotePropertyValue $daysOn -Force
  $p | Add-Member -NotePropertyName "firstSeenDate" -NotePropertyValue $firstSeen -Force
  $p | Add-Member -NotePropertyName "chgSinceFirstPct" -NotePropertyValue $chgSinceFirst -Force
  $TodayAnnotated += $p
}

# Build REMOVED List: Stocks that appeared in the past 4 trading days, are NOT on today's list!
$RemovedMap = @{}
$LookbackRemoveDates = $PriorDates | Select-Object -Last 4
foreach ($pd in $LookbackRemoveDates) {
  foreach ($oldPick in $SnapMap[$pd]) {
    if ($TodaySymSet.ContainsKey($oldPick.symbol)) { continue }
    if (-not $RemovedMap.ContainsKey($oldPick.symbol)) {
      $RemovedMap[$oldPick.symbol] = [PSCustomObject]@{
        symbol      = $oldPick.symbol
        name        = $oldPick.name
        strategy    = $oldPick.strategy
        side        = $oldPick.side
        addedDate   = $pd
        lastOnDate  = $pd
        prevClose   = [double]$oldPick.close
        prevEntry   = [double]$oldPick.entry
        prevStop    = [double]$oldPick.stop
      }
    } else {
      $RemovedMap[$oldPick.symbol].lastOnDate = $pd
    }
  }
}

$RemovedList = @()
foreach ($kv in $RemovedMap.GetEnumerator()) {
  $rm = $kv.Value
  if (-not $StockMap.ContainsKey($rm.symbol)) { continue }
  $bars = $StockMap[$rm.symbol].bars
  $ind  = $IndMap[$rm.symbol]
  $lastIdx = $bars.Count - 1
  $curClose = $bars[$lastIdx].c
  $e9 = $ind.ema9[$lastIdx]; $e21 = $ind.ema21[$lastIdx]; $e50 = $ind.ema50[$lastIdx]
  $chgPct = [math]::Round((($curClose - $rm.prevClose) / [math]::Max(0.01, $rm.prevClose)) * 100.0, 2)

  # Diagnose exact removal reason
  $reasonCode = "LOST_SETUP"
  $reasonText = "波動或縮量收窄條件已失效，暫時移出焦點清單"
  if ($rm.side -eq "LONG") {
    if ($curClose -ge $rm.prevEntry * 1.01 -and $curClose -gt $e9 * 1.035) {
      $reasonCode = "EXTENDED"
      $reasonText = "🚀 已突破向上拉升並遠離 9 EMA（超出最佳回調/突破買點，不再追高）"
    } elseif ($curClose -le $rm.prevStop -or $curClose -lt $e50) {
      $reasonCode = "BROKEN"
      $reasonText = "🔴 跌穿預設止損位或失守 50 EMA 機構線（結構轉弱剔除）"
    } elseif ($curClose -lt $e21 * 0.97) {
      $reasonCode = "DEEP_PULLBACK"
      $reasonText = "⚠️ 跌穿 21 EMA 支撐過深，等待重新止跌企穩先再觀察"
    } else {
      $reasonCode = "LOST_TIGHTNESS"
      $reasonText = "💨 成交量未再萎縮或偏離共振區（評分低於今日前段候選股）"
    }
  } else {
    if ($curClose -ge $rm.prevStop -or $curClose -gt $e50) {
      $reasonCode = "BROKEN"
      $reasonText = "🔴 強勢重上 50 EMA / 突破做空止損位（空頭結構失效）"
    } elseif ($curClose -le $rm.prevEntry * 0.96) {
      $reasonCode = "EXTENDED"
      $reasonText = "📉 已大幅向下破位遠離反彈空點（不再低位追空）"
    }
  }

  $RemovedList += [PSCustomObject]@{
    symbol       = $rm.symbol
    name         = $rm.name
    strategy     = $rm.strategy
    side         = $rm.side
    addedDate    = $rm.addedDate
    lastOnDate   = $rm.lastOnDate
    removedDate  = $LatestDate
    prevClose    = $rm.prevClose
    prevEntry    = $rm.prevEntry
    prevStop     = $rm.prevStop
    curPrice     = $curClose
    chgSinceAdd  = $chgPct
    reasonCode   = $reasonCode
    removeReason = $reasonText
  }
}
$RemovedList = $RemovedList | Sort-Object lastOnDate, symbol -Descending

# Build 5-day compact timeline summary
$DailyTimeline = @()
foreach ($rd in ($RecentDates | Sort-Object -Descending)) {
  $picksForDay = $SnapMap[$rd]
  $DailyTimeline += [PSCustomObject]@{
    date    = $rd
    count   = $picksForDay.Count
    symbols = ($picksForDay | ForEach-Object { $_.symbol })
  }
}

# 6. Load / Seed & Evaluate Forward Performance History
$HistoryList = New-Object System.Collections.ArrayList
if ((Test-Path $HistoryFile) -and (-not $ResetHistory)) {
  try {
    $loaded = Get-Content $HistoryFile -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($null -ne $loaded) { foreach ($item in $loaded) { [void]$HistoryList.Add($item) } }
  } catch {}
}

if ($HistoryList.Count -eq 0 -and $SeedBacktestDays -gt 0) {
  Write-Host "[5/6] Seeding walk-forward performance tracker (past $SeedBacktestDays trading days)..." -ForegroundColor Yellow
  $startHistIdx = [math]::Max(65, $RefBars.Count - 1 - $SeedBacktestDays)
  for ($hi = $startHistIdx; $hi -lt ($RefBars.Count - 1); $hi++) {
    $dStr = $RefBars[$hi].d
    $dayPicks = Scan-AsOfDate -TargetDate $dStr
    foreach ($p in ($dayPicks | Select-Object -First 4)) {
      [void]$HistoryList.Add([PSCustomObject]@{
        id = "${dStr}_$($p.symbol)_$($p.strategy)"; pickDate = $dStr; symbol = $p.symbol; name = $p.name
        strategy = $p.strategy; side = $p.side; score = $p.score; pickClose = $p.close
        adr = $p.adr; rs = $p.rs; entry = $p.entry; stop = $p.stop; stopPct = $p.stopPct; reason = $p.reason
      })
    }
  }
}

$ExistingIds = @{}
foreach ($h in $HistoryList) { $ExistingIds[$h.id] = $true }
foreach ($p in ($TodayAnnotated | Select-Object -First 6)) {
  $id = "${LatestDate}_$($p.symbol)_$($p.strategy)"
  if (-not $ExistingIds.ContainsKey($id)) {
    [void]$HistoryList.Add([PSCustomObject]@{
      id = $id; pickDate = $LatestDate; symbol = $p.symbol; name = $p.name
      strategy = $p.strategy; side = $p.side; score = $p.score; pickClose = $p.close
      adr = $p.adr; rs = $p.rs; entry = $p.entry; stop = $p.stop; stopPct = $p.stopPct; reason = $p.reason
    })
    $ExistingIds[$id] = $true
  }
}

Write-Host "[6/6] Evaluating forward performance for $($HistoryList.Count) tracked picks..." -ForegroundColor Yellow
$EvaluatedHistory = @()
foreach ($rec in $HistoryList) {
  $sym = $rec.symbol
  if (-not $StockMap.ContainsKey($sym)) { continue }
  $bars = $StockMap[$sym].bars; $ind = $IndMap[$sym]

  $pIdx = -1
  for ($i = $bars.Count - 1; $i -ge 0; $i--) { if ($bars[$i].d -eq $rec.pickDate) { $pIdx = $i; break } }
  if ($pIdx -lt 0) { continue }

  $isLong = ($rec.side -eq "LONG")
  $entry = [double]$rec.entry; $stop = [double]$rec.stop
  $riskPerShare = [math]::Max(0.01, [math]::Abs($entry - $stop))

  $triggered = $false; $entryDate = $null; $entryIdx = -1; $exitDate = $null; $exitPrice = $null
  $status = "WATCHING"; $mfePct = 0.0; $maePct = 0.0; $maxR = 0.0; $hit3R = $false
  $curPrice = $bars[$bars.Count - 1].c

  $maxForward = [math]::Min($bars.Count - 1, $pIdx + 30)
  for ($fi = $pIdx + 1; $fi -le $maxForward; $fi++) {
    $b = $bars[$fi]
    if (-not $triggered) {
      if (($fi - $pIdx) -gt 3) { $status = "EXPIRED"; break }
      if ($isLong -and $b.h -ge $entry) {
        $triggered = $true; $entryDate = $b.d; $entryIdx = $fi; $status = "ACTIVE"
        if ($b.l -le $stop) { $exitDate = $b.d; $exitPrice = $stop; $status = "STOPPED"; break }
      } elseif ((-not $isLong) -and $b.l -le $entry) {
        $triggered = $true; $entryDate = $b.d; $entryIdx = $fi; $status = "ACTIVE"
        if ($b.h -ge $stop) { $exitDate = $b.d; $exitPrice = $stop; $status = "STOPPED"; break }
      }
      continue
    }

    if ($isLong) {
      $favPct = (($b.h - $entry) / $entry) * 100.0; $advPct = (($b.l - $entry) / $entry) * 100.0
      $favR = ($b.h - $entry) / $riskPerShare
      if ($favPct -gt $mfePct) { $mfePct = $favPct }; if ($advPct -lt $maePct) { $maePct = $advPct }; if ($favR -gt $maxR) { $maxR = $favR }
      if ($maxR -ge 3.0) { $hit3R = $true }
      $activeStop = $(if ($hit3R) { $entry } else { $stop })
      if ($b.l -le $activeStop) { $exitDate = $b.d; $exitPrice = $activeStop; $status = $(if ($hit3R) { "CLOSED_BE" } else { "STOPPED" }); break }
      if (($fi - $entryIdx) -ge 2 -and $b.c -lt $ind.ema9[$fi] -and $b.c -gt $entry) { $exitDate = $b.d; $exitPrice = $b.c; $status = "CLOSED_TRAIL"; break }
    } else {
      $favPct = (($entry - $b.l) / $entry) * 100.0; $advPct = (($entry - $b.h) / $entry) * 100.0
      $favR = ($entry - $b.l) / $riskPerShare
      if ($favPct -gt $mfePct) { $mfePct = $favPct }; if ($advPct -lt $maePct) { $maePct = $advPct }; if ($favR -gt $maxR) { $maxR = $favR }
      if ($maxR -ge 3.0) { $hit3R = $true }
      $activeStop = $(if ($hit3R) { $entry } else { $stop })
      if ($b.h -ge $activeStop) { $exitDate = $b.d; $exitPrice = $activeStop; $status = $(if ($hit3R) { "CLOSED_BE" } else { "STOPPED" }); break }
      if (($fi - $entryIdx) -ge 2 -and $b.c -gt $ind.ema9[$fi] -and $b.c -lt $entry) { $exitDate = $b.d; $exitPrice = $b.c; $status = "CLOSED_TRAIL"; break }
    }
  }

  $refExit = $(if ($null -ne $exitPrice) { $exitPrice } else { $curPrice })
  $curPct = 0.0; $curR = 0.0
  if ($triggered) {
    $curPct = $(if ($isLong) { (($refExit - $entry) / $entry) * 100.0 } else { (($entry - $refExit) / $entry) * 100.0 })
    $curR   = $(if ($isLong) { ($refExit - $entry) / $riskPerShare } else { ($entry - $refExit) / $riskPerShare })
    if ($status -eq "ACTIVE" -and $curR -ge 3.0) { $status = "RUNNER" }
  } else {
    $curPct = $(if ($isLong) { (($curPrice - $rec.pickClose) / $rec.pickClose) * 100.0 } else { (($rec.pickClose - $curPrice) / $rec.pickClose) * 100.0 })
  }

  $EvaluatedHistory += [PSCustomObject]@{
    id = $rec.id; pickDate = $rec.pickDate; symbol = $rec.symbol; name = $rec.name
    strategy = $rec.strategy; side = $rec.side; score = $rec.score; pickClose = $rec.pickClose
    adr = $rec.adr; rs = $rec.rs; entry = $entry; stop = $stop; stopPct = $rec.stopPct; reason = $rec.reason
    triggered = $triggered; entryDate = $entryDate; exitDate = $exitDate; curPrice = $curPrice; status = $status
    returnPct = [math]::Round($curPct, 2); rMultiple = [math]::Round($curR, 2)
    mfePct = [math]::Round($mfePct, 2); maePct = [math]::Round($maePct, 2); maxR = [math]::Round($maxR, 2)
  }
}

# Attach 65-day OHLCV bars for today's annotated picks
$TodayWithCharts = @()
foreach ($p in $TodayAnnotated) {
  $bars = $StockMap[$p.symbol].bars; $ind = $IndMap[$p.symbol]
  $n = $bars.Count; $from = [math]::Max(0, $n - 65)
  $avInfo = Compute-AnchorVwap -Bars $bars -EndIdx ($n - 1) -Lookback 25

  $chartBars = @(); $cumPV = 0.0; $cumV = 0.0
  for ($i = $from; $i -lt $n; $i++) {
    $avVal = $null
    if ($i -ge $avInfo.anchorIdx) {
      $tp = ($bars[$i].h + $bars[$i].l + $bars[$i].c) / 3.0
      $vl = [math]::Max(1.0, [double]$bars[$i].v)
      $cumPV += $tp * $vl; $cumV += $vl
      $avVal = [math]::Round($cumPV / $cumV, 2)
    }
    $chartBars += [PSCustomObject]@{
      d = $bars[$i].d; o = $bars[$i].o; h = $bars[$i].h; l = $bars[$i].l; c = $bars[$i].c; v = $bars[$i].v
      e9 = [math]::Round($ind.ema9[$i], 2); e21 = [math]::Round($ind.ema21[$i], 2); e50 = [math]::Round($ind.ema50[$i], 2); av = $avVal
    }
  }

  $TodayWithCharts += [PSCustomObject]@{
    symbol = $p.symbol; name = $p.name; strategy = $p.strategy; side = $p.side; score = $p.score
    listStatus = $p.listStatus; daysOnList = $p.daysOnList; firstSeenDate = $p.firstSeenDate; chgSinceFirstPct = $p.chgSinceFirstPct
    close = $p.close; chgPct = $p.chgPct; adr = $p.adr; rs = $p.rs; r1m = $p.r1m; r3m = $p.r3m
    ema9 = $p.ema9; ema21 = $p.ema21; ema50 = $p.ema50; avwap = $p.avwap; anchorDate = $avInfo.anchorDate
    entry = $p.entry; stop = $p.stop; stopPct = $p.stopPct; volRatio = $p.volRatio; isInsideDay = $p.isInsideDay
    reason = $p.reason; bars = $chartBars
  }
}

$HistoryList | ConvertTo-Json -Depth 5 | Set-Content -Path $HistoryFile -Encoding UTF8

$NewCount     = ($TodayWithCharts | Where-Object { $_.listStatus -eq "NEW" }).Count
$KeptCount    = ($TodayWithCharts | Where-Object { $_.listStatus -eq "KEPT" }).Count
$RemovedCount = $RemovedList.Count

# 7. Compute Hot Themes / Sectors / Sub-Sectors Performance & Constituent Leader Rankings
Write-Host "[7/7] Computing multi-timeframe performance & breadth for $($ThemeDefs.Count) Themes..." -ForegroundColor Yellow

# SPY reference returns for Relative Strength vs Market
$Spy1D = 0.0; $Spy5D = 0.0; $Spy1M = 0.0; $Spy3M = 0.0
if ($StockMap.ContainsKey("SPY")) {
  $sb = $StockMap["SPY"].bars; $sn = $sb.Count - 1
  if ($sn -ge 63) {
    $Spy1D = (($sb[$sn].c / $sb[$sn - 1].c) - 1.0) * 100.0
    $Spy5D = (($sb[$sn].c / $sb[$sn - 5].c) - 1.0) * 100.0
    $Spy1M = (($sb[$sn].c / $sb[$sn - 21].c) - 1.0) * 100.0
    $Spy3M = (($sb[$sn].c / $sb[$sn - 63].c) - 1.0) * 100.0
  }
}

# Map Today's Watchlist Picks by symbol for cross-linking
$TodayPickBySym = @{}
foreach ($tp in $TodayWithCharts) { $TodayPickBySym[$tp.symbol] = $tp }

# Cross-sectional RS rank across ALL loaded non-ETF/non-benchmark stocks for theme members
$AllMemberRaw = @()
foreach ($sym in $StockMap.Keys) {
  if ($Benchmarks -contains $sym) { continue }
  $b = $StockMap[$sym].bars; $n = $b.Count - 1
  if ($n -lt 63) { continue }
  $r1 = (($b[$n].c / $b[$n - 21].c) - 1.0) * 100.0
  $r3 = (($b[$n].c / $b[$n - 63].c) - 1.0) * 100.0
  $r6 = (($b[$n].c / $b[[math]::Max(0, $n - 126)].c) - 1.0) * 100.0
  $AllMemberRaw += [PSCustomObject]@{ symbol = $sym; rsRaw = (0.40 * $r1 + 0.35 * $r3 + 0.25 * $r6) }
}
$AllMemberSorted = $AllMemberRaw | Sort-Object rsRaw
$GlobalRsMap = @{}
for ($i = 0; $i -lt $AllMemberSorted.Count; $i++) {
  $GlobalRsMap[$AllMemberSorted[$i].symbol] = [math]::Max(1, [math]::Min(99, [int][math]::Round((($i + 1) / [double]$AllMemberSorted.Count) * 99)))
}

$ThemesReport = @()
foreach ($td in $ThemeDefs) {
  $members = @()
  $sum1D = 0.0; $sum5D = 0.0; $sum1M = 0.0; $sum3M = 0.0
  $cntAbove9 = 0; $cntAbove21 = 0; $cntAbove50 = 0; $wlHits = 0

  foreach ($tk in $td.tickers) {
    $sym = $tk.Trim().ToUpper()
    if (-not $StockMap.ContainsKey($sym)) { continue }
    $bars = $StockMap[$sym].bars; $ind = $IndMap[$sym]
    $n = $bars.Count - 1
    if ($n -lt 63) { continue }

    $cur = $bars[$n]
    $r1d = (($cur.c / $bars[$n - 1].c) - 1.0) * 100.0
    $r5d = (($cur.c / $bars[$n - 5].c) - 1.0) * 100.0
    $r1m = (($cur.c / $bars[$n - 21].c) - 1.0) * 100.0
    $r3m = (($cur.c / $bars[$n - 63].c) - 1.0) * 100.0
    $adr = $ind.adr20[$n]
    $e9  = $ind.ema9[$n]; $e21 = $ind.ema21[$n]; $e50 = $ind.ema50[$n]
    $ab9 = ($cur.c -gt $e9); $ab21 = ($cur.c -gt $e21); $ab50 = ($cur.c -gt $e50)
    $rs  = $(if ($GlobalRsMap.ContainsKey($sym)) { $GlobalRsMap[$sym] } else { 50 })

    $sum1D += $r1d; $sum5D += $r5d; $sum1M += $r1m; $sum3M += $r3m
    if ($ab9) { $cntAbove9++ }; if ($ab21) { $cntAbove21++ }; if ($ab50) { $cntAbove50++ }

    $wlTag = $null
    $setupNote = "觀察中"
    if ($TodayPickBySym.ContainsKey($sym)) {
      $wlTag = $TodayPickBySym[$sym].strategy
      $wlHits++
      $setupNote = "⭐ 已入選今日 Watchlist！"
    } elseif ($ab9 -and $ab21 -and $ab50) {
      $distE9 = (($cur.c - $e9) / $e9) * 100.0
      $setupNote = $(if ($distE9 -gt 6.0) { "🔥 主升延伸 (+$([math]::Round($distE9,1))% 離9E)，等回調" } else { "🟢 多頭領漲，貼近 9/21 EMA" })
    } elseif ($ab50 -and (-not $ab9)) {
      $setupNote = "👀 回踩 21/50 EMA 中，留意縮量止跌"
    } elseif (-not $ab50) {
      $setupNote = "🔻 失守 50 EMA，弱勢避開"
    }

    $members += [PSCustomObject]@{
      symbol    = $sym
      name      = $StockMap[$sym].name
      close     = $cur.c
      r1d       = [math]::Round($r1d, 2)
      r5d       = [math]::Round($r5d, 2)
      r1m       = [math]::Round($r1m, 2)
      r3m       = [math]::Round($r3m, 2)
      adr       = [math]::Round($adr, 2)
      rs        = $rs
      above9    = $ab9
      above21   = $ab21
      above50   = $ab50
      inWl      = $wlTag
      setupNote = $setupNote
    }
  }

  $mCount = $members.Count
  if ($mCount -eq 0) { continue }

  $avg1D = [math]::Round($sum1D / $mCount, 2)
  $avg5D = [math]::Round($sum5D / $mCount, 2)
  $avg1M = [math]::Round($sum1M / $mCount, 2)
  $avg3M = [math]::Round($sum3M / $mCount, 2)
  $rsVsSpy5D = [math]::Round($avg5D - $Spy5D, 2)
  $rsVsSpy1M = [math]::Round($avg1M - $Spy1M, 2)
  $pctAbove21 = [int][math]::Round(($cntAbove21 / [double]$mCount) * 100)
  $pctAbove50 = [int][math]::Round(($cntAbove50 / [double]$mCount) * 100)

  # Composite Theme Heat Score & Stage
  $heatScore = [math]::Round((0.45 * $avg5D * 3.0) + (0.35 * $avg1M) + (0.20 * $avg3M * 0.4) + ($pctAbove21 * 0.15), 1)
  $stageCode = "CONSOLIDATING"
  $stageLabel = "🟡 強勢整理 (留意回調)"
  if ($rsVsSpy5D -gt 0.8 -and $rsVsSpy1M -gt 1.5 -and $pctAbove21 -ge 55) {
    $stageCode = "HOT"
    $stageLabel = "🔥 熱炒領漲 (資金主戰場)"
  } elseif ($rsVsSpy5D -gt 1.5 -and $pctAbove21 -ge 45) {
    $stageCode = "ROTATING_IN"
    $stageLabel = "⚡ 資金剛輪入 (新啟動)"
  } elseif ($pctAbove50 -lt 42 -and $rsVsSpy1M -lt -1.0) {
    $stageCode = "WEAK"
    $stageLabel = "❄️ 資金流出 (偏弱避開)"
  }

  $sortedMembers = $members | Sort-Object rs, r1m -Descending
  $topLeaders = ($sortedMembers | Select-Object -First 3 | ForEach-Object { $_.symbol })

  $ThemesReport += [PSCustomObject]@{
    id          = $td.id
    category    = $td.category
    name        = $td.name
    desc        = $td.desc
    count       = $mCount
    wlHits      = $wlHits
    r1d         = $avg1D
    r5d         = $avg5D
    r1m         = $avg1M
    r3m         = $avg3M
    rsVsSpy5D   = $rsVsSpy5D
    rsVsSpy1M   = $rsVsSpy1M
    pctAbove21  = $pctAbove21
    pctAbove50  = $pctAbove50
    heatScore   = $heatScore
    stageCode   = $stageCode
    stageLabel  = $stageLabel
    topLeaders  = $topLeaders
    members     = $sortedMembers
  }
}
$ThemesReport = $ThemesReport | Sort-Object heatScore -Descending

# 8. Compute JdK Relative Rotation Graph (RRG) vs SPY — 5-day trail (default display: 3-trading-day trail)
Write-Host "[8/8] Computing JdK Relative Rotation Graph (RRG) trails vs SPY..." -ForegroundColor Yellow

function Compute-RrgTrailFromRatioSeries {
  param([double[]]$RatioArr, [string[]]$DatesArr, [int]$TrailPoints = 6)
  $n = $RatioArr.Count
  if ($n -lt 45) { return @() }

  # Step 1: Smooth RS with 10-day SMA, then Z-score over rolling 20-day window -> JdK RS-Ratio
  $rs10 = New-Object double[] $n
  for ($i = 0; $i -lt $n; $i++) {
    $w = [math]::Min($i + 1, 10)
    $s = 0.0; for ($j = $i - $w + 1; $j -le $i; $j++) { $s += $RatioArr[$j] }
    $rs10[$i] = $s / $w
  }

  $rsRatio = New-Object double[] $n
  for ($i = 0; $i -lt $n; $i++) {
    if ($i -lt 25) { $rsRatio[$i] = 100.0; continue }
    $win = 20
    $mean = 0.0; for ($j = $i - $win + 1; $j -le $i; $j++) { $mean += $rs10[$j] }; $mean /= $win
    $var = 0.0;  for ($j = $i - $win + 1; $j -le $i; $j++) { $d = $rs10[$j] - $mean; $var += $d * $d }
    $std = [math]::Sqrt($var / $win)
    # Blend structural ratio vs 30-day SMA + normalized z-score for smooth institutional JdK behavior
    $s30 = 0.0; for ($j = $i - 29; $j -le $i; $j++) { $s30 += $RatioArr[$j] }; $s30 /= 30.0
    $pctRel = (($rs10[$i] / [math]::Max(0.0001, $s30)) - 1.0) * 100.0
    $zVal = $(if ($std -gt 0.0001) { ($rs10[$i] - $mean) / $std } else { 0.0 })
    $rsRatio[$i] = 100.0 + (0.65 * $pctRel) + (0.95 * $zVal)
  }

  # Step 2: JdK RS-Momentum = rate of change of RS-Ratio smoothed
  $rsMom = New-Object double[] $n
  for ($i = 0; $i -lt $n; $i++) {
    if ($i -lt 36) { $rsMom[$i] = 100.0; continue }
    $momRaw = ($rsRatio[$i] - $rsRatio[$i - 10]) * 0.85
    # Smooth over 3 days to match crisp directional arrows
    $prevRaw = ($rsRatio[$i - 1] - $rsRatio[$i - 11]) * 0.85
    $prev2Raw = ($rsRatio[$i - 2] - $rsRatio[$i - 12]) * 0.85
    $rsMom[$i] = 100.0 + ($momRaw * 0.55 + $prevRaw * 0.30 + $prev2Raw * 0.15)
  }

  $pts = @()
  $startPt = [math]::Max(0, $n - $TrailPoints)
  for ($i = $startPt; $i -lt $n; $i++) {
    $pts += [PSCustomObject]@{
      d = $DatesArr[$i]
      x = [math]::Round($rsRatio[$i], 2)
      y = [math]::Round($rsMom[$i], 2)
    }
  }
  return $pts
}

function Get-RrgQuadrant {
  param([double]$X, [double]$Y)
  if ($X -ge 100.0 -and $Y -ge 100.0) { return "Leading" }
  if ($X -ge 100.0 -and $Y -lt 100.0)  { return "Weakening" }
  if ($X -lt 100.0 -and $Y -ge 100.0)  { return "Improving" }
  return "Lagging"
}

$RrgSectors = @()
$RrgThemes  = @()

if ($StockMap.ContainsKey("SPY")) {
  $spyBars = $StockMap["SPY"].bars
  $spyByDate = @{}
  foreach ($sb in $spyBars) { $spyByDate[$sb.d] = $sb.c }
  $spyDates = $spyBars | ForEach-Object { $_.d }

  # A: 19 Sector / Theme ETFs vs SPY
  foreach ($def in $RrgSectorDefs) {
    $sym = $def.s
    if (-not $StockMap.ContainsKey($sym)) { continue }
    $bars = $StockMap[$sym].bars
    $ratios = New-Object System.Collections.ArrayList
    $dates  = New-Object System.Collections.ArrayList
    foreach ($b in $bars) {
      if ($spyByDate.ContainsKey($b.d) -and $spyByDate[$b.d] -gt 0) {
        [void]$ratios.Add(100.0 * ($b.c / $spyByDate[$b.d]))
        [void]$dates.Add($b.d)
      }
    }
    if ($ratios.Count -lt 45) { continue }
    $trail = Compute-RrgTrailFromRatioSeries -RatioArr $ratios.ToArray() -DatesArr $dates.ToArray() -TrailPoints 6
    if ($trail.Count -ge 4) {
      $head = $trail[$trail.Count - 1]
      $RrgSectors += [PSCustomObject]@{
        symbol   = $sym
        label    = $def.n
        color    = $def.c
        quadrant = (Get-RrgQuadrant -X $head.x -Y $head.y)
        x        = $head.x
        y        = $head.y
        trail    = $trail
      }
    }
  }

  # B: 14 Custom Hot Concepts (Equal-Weighted Basket) vs SPY
  $ThemeColors = @("#22c55e","#38bdf8","#f59e0b","#a78bfa","#fb7185","#22d3ee","#fde047","#fb923c","#f472b6","#86efac","#93c5fd","#ef4444","#cbd5e1","#a3e635")
  $ti = 0
  foreach ($td in $ThemeDefs) {
    $col = $ThemeColors[$ti % $ThemeColors.Count]; $ti++
    # Build aligned equal-weighted basket index over last 65 SPY trading dates
    $useDates = $spyDates | Select-Object -Last 65
    $memberMaps = @()
    foreach ($tk in $td.tickers) {
      $sym = $tk.Trim().ToUpper()
      if (-not $StockMap.ContainsKey($sym)) { continue }
      $m = @{}
      foreach ($mb in $StockMap[$sym].bars) { $m[$mb.d] = $mb.c }
      if ($m.ContainsKey($useDates[0]) -and $m.ContainsKey($useDates[$useDates.Count - 1])) {
        $memberMaps += @{ map = $m; base = $m[$useDates[0]] }
      }
    }
    if ($memberMaps.Count -lt 2) { continue }

    $ratios = New-Object System.Collections.ArrayList
    $dates  = New-Object System.Collections.ArrayList
    foreach ($dStr in $useDates) {
      $sumNorm = 0.0; $cnt = 0
      foreach ($mm in $memberMaps) {
        if ($mm.map.ContainsKey($dStr) -and $mm.base -gt 0) {
          $sumNorm += ($mm.map[$dStr] / $mm.base) * 100.0
          $cnt++
        }
      }
      if ($cnt -gt 0 -and $spyByDate[$dStr] -gt 0) {
        $basketVal = $sumNorm / $cnt
        [void]$ratios.Add(100.0 * ($basketVal / $spyByDate[$dStr]))
        [void]$dates.Add($dStr)
      }
    }
    if ($ratios.Count -lt 45) { continue }
    $trail = Compute-RrgTrailFromRatioSeries -RatioArr $ratios.ToArray() -DatesArr $dates.ToArray() -TrailPoints 6
    if ($trail.Count -ge 4) {
      $head = $trail[$trail.Count - 1]
      $ShortLabelMap = @{
        "memory_storage"     = "儲存記憶體"
        "optical_net"        = "光通訊"
        "ai_semis"           = "AI晶片"
        "cyber_ai_soft"      = "網安軟件"
        "power_nuclear"      = "核電電力"
        "quantum_space"      = "量子太空"
        "crypto_fintech"     = "加密金融"
        "gold_silver_metals" = "金銀銅"
        "mega_internet"      = "互聯網"
        "ev_robotics"        = "EV機械人"
        "biotech_medtech"    = "醫療生技"
        "consumer_growth"    = "消費品牌"
        "clean_solar"        = "太陽能"
        "sector_etfs"        = "大板塊ETF"
      }
      $shortCode = $(if ($ShortLabelMap.ContainsKey($td.id)) { $ShortLabelMap[$td.id] } else { $td.id })
      $RrgThemes += [PSCustomObject]@{
        id       = $td.id
        symbol   = $shortCode
        label    = $td.name
        color    = $col
        quadrant = (Get-RrgQuadrant -X $head.x -Y $head.y)
        x        = $head.x
        y        = $head.y
        trail    = $trail
      }
    }
  }
}

function Get-ZoneTimeString {
  param([string]$WinId, [string]$IanaId, [string]$Suffix)
  try {
    $tz = [TimeZoneInfo]::FindSystemTimeZoneById($WinId)
    return [TimeZoneInfo]::ConvertTimeFromUtc((Get-Date).ToUniversalTime(), $tz).ToString("yyyy-MM-dd HH:mm") + " " + $Suffix
  } catch {
    try {
      $tz = [TimeZoneInfo]::FindSystemTimeZoneById($IanaId)
      return [TimeZoneInfo]::ConvertTimeFromUtc((Get-Date).ToUniversalTime(), $tz).ToString("yyyy-MM-dd HH:mm") + " " + $Suffix
    } catch {
      return (Get-Date).ToUniversalTime().ToString("yyyy-MM-dd HH:mm UTC")
    }
  }
}

$Payload = [PSCustomObject]@{
  generatedAtUtc = (Get-Date).ToUniversalTime().ToString("yyyy-MM-dd HH:mm:ss UTC")
  generatedAtEst = (Get-ZoneTimeString -WinId "Eastern Standard Time" -IanaId "America/New_York" -Suffix "EST")
  generatedAtHkt = (Get-ZoneTimeString -WinId "China Standard Time" -IanaId "Asia/Hong_Kong" -Suffix "HKT")
  marketDate     = $LatestDate
  universeCount  = $StockMap.Count
  spyBench       = [PSCustomObject]@{ r1d = [math]::Round($Spy1D,2); r5d = [math]::Round($Spy5D,2); r1m = [math]::Round($Spy1M,2); r3m = [math]::Round($Spy3M,2) }
  diffSummary    = [PSCustomObject]@{ newCount = $NewCount; keptCount = $KeptCount; removedCount = $RemovedCount }
  regime         = [PSCustomObject]@{ status = $RegimeStatus; label = $RegimeLabel; advice = $RegimeAdvice; indices = $RegimeIndices }
  rrg            = [PSCustomObject]@{ benchmark = "SPY"; asOf = $LatestDate; sectors = $RrgSectors; themes = $RrgThemes }
  themes         = $ThemesReport
  todayPicks     = $TodayWithCharts
  removedPicks   = $RemovedList
  dailyTimeline  = $DailyTimeline
  history        = ($EvaluatedHistory | Sort-Object pickDate -Descending)
}

$JsonPayload = $Payload | ConvertTo-Json -Depth 6 -Compress
$JsonPayload | Set-Content -Path $LatestFile -Encoding UTF8
"window.WATCHLIST_DB = $JsonPayload;" | Set-Content -Path $JsBundle -Encoding UTF8

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "  DONE! Market Date: $LatestDate | NEW: $NewCount | KEPT: $KeptCount | REMOVED: $RemovedCount" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
