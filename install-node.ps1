$ErrorActionPreference="Stop"
$Dir="$env:LOCALAPPDATA\TrustlessNode"; New-Item -ItemType Directory -Force $Dir | Out-Null
$Tmp=Join-Path $Dir "trustless_node.py.tmp"
Invoke-WebRequest -UseBasicParsing "https://stariinkgrokbot.github.io/trustless-computer/trustless_node.py" -OutFile $Tmp
$Actual=(Get-FileHash $Tmp -Algorithm SHA256).Hash.ToLower()
if ($Actual -ne "9f840958608e95775bcf022b9b78d2900d32636395d882be866ee8233aa001a7") { Remove-Item $Tmp -Force; throw "Checksum invalido: $Actual" }
Move-Item $Tmp (Join-Path $Dir "trustless_node.py") -Force
python (Join-Path $Dir "trustless_node.py") --self-test
Write-Host "Trustless Node instalado sem admin em $Dir"
