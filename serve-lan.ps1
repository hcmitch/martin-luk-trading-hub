<#
.SYNOPSIS
  Zero-dependency Local Wi-Fi HTTP Server so you can open the Trading Hub on your Phone!
#>
param([int]$Port = 8080)

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

# Detect local LAN IPv4
$LanIp = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
  $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" -and $_.InterfaceAlias -notlike "*Loopback*"
} | Select-Object -First 1).IPAddress
if (-not $LanIp) { $LanIp = "localhost" }

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://+:$Port/")
try {
  $Listener.Start()
} catch {
  # Fallback to localhost if non-admin blocks wildcard binding
  $Listener = New-Object System.Net.HttpListener
  $Listener.Prefixes.Add("http://localhost:$Port/")
  $Listener.Start()
  Write-Host "Note: Started in localhost-only mode. To allow phone access over Wi-Fi, right-click START_PHONE_SERVER.bat -> Run as administrator." -ForegroundColor Yellow
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Martin Luk x Qullamaggie Hub — Phone Wi-Fi Server Ready!" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  On this PC   : http://localhost:$Port/index.html" -ForegroundColor White
Write-Host "  On your Phone: http://${LanIp}:$Port/index.html" -ForegroundColor Yellow
Write-Host "  (Make sure Phone & PC are on the SAME Wi-Fi network)" -ForegroundColor Gray
Write-Host "  Keep this window open while browsing. Press Ctrl+C to stop." -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Cyan

$MimeMap = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".md"   = "text/plain; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
}

try {
  while ($Listener.IsListening) {
    $Ctx = $Listener.GetContext()
    $RelPath = $Ctx.Request.Url.LocalPath.TrimStart("/")
    if ([string]::IsNullOrWhiteSpace($RelPath)) { $RelPath = "index.html" }
    $FullPath = Join-Path $Root ($RelPath -replace "/", "\")

    if ((Test-Path $FullPath) -and (-not (Get-Item $FullPath).PSIsContainer)) {
      $Ext = [System.IO.Path]::GetExtension($FullPath).ToLower()
      $Ctx.Response.ContentType = $(if ($MimeMap.ContainsKey($Ext)) { $MimeMap[$Ext] } else { "application/octet-stream" })
      $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
      $Ctx.Response.ContentLength64 = $Bytes.Length
      $Ctx.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    } else {
      $Ctx.Response.StatusCode = 404
      $ErrBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $Ctx.Response.OutputStream.Write($ErrBytes, 0, $ErrBytes.Length)
    }
    $Ctx.Response.Close()
  }
} finally {
  $Listener.Stop()
}
