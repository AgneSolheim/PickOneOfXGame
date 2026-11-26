# Dev-only: generates placeholder word audio (WAV) with the Windows speech engine.
# Replace these files with real recordings before release.
Add-Type -AssemblyName System.Speech

$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'public\lang\english\audios'
New-Item -ItemType Directory -Force -Path $out | Out-Null

$set = Get-Content (Join-Path $root 'pick_one_set5.json') -Raw | ConvertFrom-Json
$clips = @{}
foreach ($o in $set.object_list) { $clips[$o.object_id] = $o.stimulus }

$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.Rate = -2
$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(22050, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
foreach ($id in $clips.Keys) {
  $voice.SetOutputToWaveFile((Join-Path $out "$id.wav"), $format)
  $voice.Speak($clips[$id])
  $voice.SetOutputToNull()
}
$voice.Dispose()
Write-Host "Wrote $($clips.Count) clips to $out"
