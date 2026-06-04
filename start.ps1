$AppDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BundledNode = "C:\Users\saich\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
Set-Location $AppDir

if (Test-Path $BundledNode) {
  & $BundledNode server.js
} else {
  node server.js
}
