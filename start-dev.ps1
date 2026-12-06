<#
.SYNOPSIS
  All-in-one SlimeAI mobile dev launcher & ADB keepalive script (gitignored).
.DESCRIPTION
  Handles PATH setup (Node + Android platform-tools), stale port/Metro cleanup,
  ADB server health check, USB device detection, persistent `adb reverse` watchdog,
  Metro bundler startup, and automatic Android dev app relaunch once Metro is ready.
.EXAMPLE
  .\start-dev.ps1
  .\start-dev.ps1 -Clear
  .\start-dev.ps1 -ResetAdb -NoLaunch
#>
[CmdletBinding()]
param(
  [int]$Port = 8081,
  [int[]]$ExtraPorts = @(),
  [string]$Package = "com.slimeai.consumer.dev",
  [string]$Serial = "",
  [switch]$Clear,
  [switch]$ResetAdb,
  [switch]$WaitForDevice,
  [switch]$NoLaunch,
  [switch]$Install
)

$ErrorActionPreference = "Stop"
$ProjectDir = $PSScriptRoot
Set-Location $ProjectDir

Write-Host "`n=== SlimeAI Dev Server & ADB Bootstrap ===" -ForegroundColor Cyan

# 1. Ensure Node.js & Android platform-tools are on PATH
$candidatePaths = @(
  "C:\Program Files\nodejs",
  (Join-Path $env:LOCALAPPDATA "Android\Sdk\platform-tools"),
  $(if ($env:ANDROID_HOME) { Join-Path $env:ANDROID_HOME "platform-tools" }),
  $(if ($env:ANDROID_SDK_ROOT) { Join-Path $env:ANDROID_SDK_ROOT "platform-tools" })
) | Where-Object { $_ -and (Test-Path $_) }

foreach ($dir in $candidatePaths) {
  if (($env:PATH -split ";") -notcontains $dir) {
    $env:PATH = "$dir;$env:PATH"
  }
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node.js not found on PATH or in C:\Program Files\nodejs."
}
$hasAdb = $null -ne (Get-Command adb -ErrorAction SilentlyContinue)
if (-not $hasAdb) {
  Write-Warning "adb.exe not found; continuing with Metro only (LAN/Wi-Fi mode)."
}

# 2. Clean up stale listeners on Metro port (prevents interactive port-in-use prompts)
function Stop-StalePortListeners([int]$TargetPort) {
  $pids = @()
  try {
    $conns = Get-NetTCPConnection -LocalPort $TargetPort -State Listen -ErrorAction SilentlyContinue
    if ($conns) {
      $pids = $conns | Select-Object -ExpandProperty OwningProcess -Unique
    }
  } catch {
    # Fallback for older Windows/PowerShell
    $lines = netstat -ano | Select-String ":$TargetPort\s+.*LISTENING\s+(\d+)$"
    foreach ($m in $lines) {
      if ($m.Matches.Count -gt 0) {
        $pids += [int]$m.Matches[0].Groups[1].Value
      }
    }
  }

  foreach ($procId in ($pids | Select-Object -Unique)) {
    if ($procId -gt 0 -and $procId -ne $PID) {
      $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
      $pname = if ($proc) { $proc.ProcessName } else { "PID $procId" }
      Write-Host "[cleanup] Stopping stale listener on port $TargetPort ($pname, PID $procId)..." -ForegroundColor Yellow
      Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
    }
  }
}

Stop-StalePortListeners -TargetPort $Port

# 3. Ensure ADB daemon is healthy & detect attached devices
function Get-ReadyDevices {
  $raw = adb devices 2>$null
  $ready = @()
  foreach ($line in $raw) {
    if ($line -match "^([^\s]+)\s+(device|unauthorized|offline)\s*$") {
      $id = $matches[1]
      $state = $matches[2]
      if ($state -eq "device") {
        $ready += $id
      } elseif ($state -eq "unauthorized") {
        Write-Warning "Device $id is unauthorized — unlock phone and accept the USB debugging prompt."
      } elseif ($state -eq "offline") {
        Write-Warning "Device $id is offline — try toggling USB debugging or reconnecting cable."
      }
    }
  }
  return ,$ready
}

$targetSerials = @()
if ($hasAdb) {
  if ($ResetAdb) {
    Write-Host "[adb] Resetting ADB server..." -ForegroundColor Yellow
    adb kill-server 2>$null | Out-Null
    Start-Sleep -Milliseconds 500
  }

  adb start-server | Out-Null
  $targetSerials = Get-ReadyDevices

  if ($WaitForDevice -and $targetSerials.Count -eq 0) {
    Write-Host "[adb] Waiting for Android device..." -ForegroundColor Yellow
    adb wait-for-device | Out-Null
    $targetSerials = Get-ReadyDevices
  }

  if ($Serial) {
    $targetSerials = @($Serial)
  }

  $allPorts = @($Port) + $ExtraPorts | Select-Object -Unique
  if ($targetSerials.Count -gt 0) {
    foreach ($dev in $targetSerials) {
      foreach ($p in $allPorts) {
        adb -s $dev reverse "tcp:$p" "tcp:$p" | Out-Null
      }
      Write-Host "[adb] Port reverse active for $dev ($($allPorts -join ', '))" -ForegroundColor Green
    }

    if ($Install) {
      $apkPath = Join-Path $ProjectDir "android\app\build\outputs\apk\debug\app-debug.apk"
      if (Test-Path $apkPath) {
        foreach ($dev in $targetSerials) {
          Write-Host "[adb] Installing $apkPath onto $dev..." -ForegroundColor Cyan
          adb -s $dev install -r $apkPath
        }
      } else {
        Write-Host "[build] Running npx expo run:android..." -ForegroundColor Cyan
        npx expo run:android
      }
    }
  } else {
    Write-Warning "No USB-attached 'device' found. Metro will run on LAN; reconnect USB and rerun anytime."
  }
}

# 4. Launch background watchdog: waits for Metro readiness, relaunches app once ready,
#    and continuously keeps `adb reverse` + adb server alive every 10s.
$watchdogJob = Start-Job -ArgumentList @($Port, $ExtraPorts, $Package, $targetSerials, ([bool]$NoLaunch), ([bool]$hasAdb)) -ScriptBlock {
  param($Port, $ExtraPorts, $Package, $Serials, $SkipLaunch, $HasAdb)

  $allPorts = @($Port) + $ExtraPorts | Select-Object -Unique
  $launched = $false
  $statusUrl = "http://127.0.0.1:$Port/status"

  while ($true) {
    if (-not $launched) {
      try {
        $resp = Invoke-WebRequest -Uri $statusUrl -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        if ($resp.Content -match "packager-status:running") {
          if ($HasAdb -and -not $SkipLaunch -and $Serials.Count -gt 0) {
            foreach ($dev in $Serials) {
              foreach ($p in $allPorts) {
                adb -s $dev reverse "tcp:$p" "tcp:$p" 2>$null | Out-Null
              }
              adb -s $dev shell am force-stop $Package 2>$null | Out-Null
              adb -s $dev shell monkey -p $Package -c android.intent.category.LAUNCHER 1 2>$null | Out-Null
            }
          }
          $launched = $true
        }
      } catch {
        # Metro still booting
      }
    } elseif ($HasAdb -and $Serials.Count -gt 0) {
      # Keep adb server + reverse tunnel alive after Metro is up
      foreach ($dev in $Serials) {
        foreach ($p in $allPorts) {
          adb -s $dev reverse "tcp:$p" "tcp:$p" 2>$null | Out-Null
        }
      }
    }

    Start-Sleep -Seconds $(if ($launched) { 10 } else { 2 })
  }
}

# 5. Start Expo Metro Bundler in foreground with clean teardown on exit
$expoArgs = @("expo", "start", "--port", "$Port")
if ($Clear) {
  $expoArgs += "--clear"
}

Write-Host "[metro] Starting npx $($expoArgs -join ' ')..." -ForegroundColor Cyan
try {
  & npx @expoArgs
} finally {
  Write-Host "`n[cleanup] Stopping ADB keepalive watchdog..." -ForegroundColor Yellow
  if ($watchdogJob) {
    Stop-Job -Job $watchdogJob -ErrorAction SilentlyContinue
    Remove-Job -Job $watchdogJob -Force -ErrorAction SilentlyContinue
  }
}
