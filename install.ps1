$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$HomeDir = $env:USERPROFILE
if (-not $HomeDir) { $HomeDir = $env:HOME }
if (-not $HomeDir) { throw '找不到用户目录（USERPROFILE / HOME）。' }

$SrcPt = Join-Path $Root 'plugins\agy-powertools'
$SrcJp = Join-Path $Root 'plugins\jason-agy-plus'
$DestRoot = Join-Path $HomeDir '.gemini\config\plugins'
$DestPt = Join-Path $DestRoot 'agy-powertools'
$DestJp = Join-Path $DestRoot 'jason-agy-plus'

if (-not (Test-Path (Join-Path $SrcPt 'plugin.json')) -or -not (Test-Path (Join-Path $SrcJp 'plugin.json'))) {
  throw '压缩包不完整，缺少 plugins\agy-powertools 或 plugins\jason-agy-plus。'
}

New-Item -ItemType Directory -Force -Path $DestRoot | Out-Null
function Copy-Plugin($Src, $Dest) {
  if (Test-Path $Dest) { Remove-Item -Recurse -Force $Dest }
  New-Item -ItemType Directory -Force -Path $Dest | Out-Null
  Copy-Item -Path (Join-Path $Src '*') -Destination $Dest -Recurse -Force
}
Copy-Plugin $SrcPt $DestPt
Copy-Plugin $SrcJp $DestJp

Write-Host "已安装 Jason Agy Suite："
Write-Host "  - Agy Powertools  -> $DestPt"
Write-Host "  - Jason Plus      -> $DestJp"
Write-Host "请重新打开 Antigravity 后生效。不会改官方安装包。"
Write-Host "本套件已关闭指向官方 Powertools 仓库的应用内自动更新，以免只更新一半。"
