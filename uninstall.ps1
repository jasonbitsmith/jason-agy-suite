$ErrorActionPreference = 'Stop'
$HomeDir = $env:USERPROFILE
if (-not $HomeDir) { $HomeDir = $env:HOME }
$KeepPowertools = $args -contains '--keep-powertools'
$DestRoot = Join-Path $HomeDir '.gemini\config\plugins'
$DestPt = Join-Path $DestRoot 'agy-powertools'
$DestJp = Join-Path $DestRoot 'jason-agy-plus'
$DataJp = Join-Path $HomeDir '.gemini\antigravity\plugin_data\jason-agy-plus'

if (Test-Path $DestJp) { Remove-Item -Recurse -Force $DestJp }
if (Test-Path $DataJp) { Remove-Item -Recurse -Force $DataJp }
Write-Host '已移除 Jason Plus 及其设置。'

if ($KeepPowertools) {
  Write-Host "已保留 Agy Powertools（$DestPt）。"
  Write-Host '注意：这一份仍是套件版。若要换回官方原版，请到 https://github.com/WhiteBr1ck/agy-powertools 重新安装。'
} else {
  if (Test-Path $DestPt) { Remove-Item -Recurse -Force $DestPt }
  Write-Host '已移除套件自带的 Agy Powertools。'
}
Write-Host '重新打开 Antigravity 后生效。官方客户端安装包没有被修改。'
