param([string]$Seq)
# PPSSPP pəncərəsini idarə edir: "wait:5;Z;shot:C:\x.png" kimi ardıcıllıq. Z=X düyməsi, X=O, A=kvadrat, S=üçbucaq, SPACE=Start, UP/DOWN/LEFT/RIGHT
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System; using System.Runtime.InteropServices;
public class W {
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr h, ref POINT p);
  [DllImport("user32.dll")] public static extern void keybd_event(byte vk, byte sc, uint f, UIntPtr e);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern uint MapVirtualKey(uint c, uint t);
  public struct RECT { public int L, T, R, B; } public struct POINT { public int X, Y; }
}
"@
[W]::SetProcessDPIAware() | Out-Null
$p = Get-Process PPSSPPWindows64 -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $p) { Write-Output "PPSSPP işləmir"; exit 1 }
$h = $p.MainWindowHandle
$vk = @{ Z = 0x5A; X = 0x58; A = 0x41; S = 0x53; SPACE = 0x20; UP = 0x26; DOWN = 0x28; LEFT = 0x25; RIGHT = 0x27; V = 0x56; ENTER = 0x0D; F2 = 0x71 }
foreach ($s in $Seq.Split(';')) {
  if ($s -like 'wait:*') { Start-Sleep -Milliseconds ([int]([double]$s.Substring(5) * 1000)); continue }
  [W]::ShowWindow($h, 9) | Out-Null; [W]::SetForegroundWindow($h) | Out-Null; Start-Sleep -Milliseconds 150
  if ($s -like 'shot:*') {
    $r = New-Object W+RECT; [W]::GetClientRect($h, [ref]$r) | Out-Null; $pt = New-Object W+POINT; [W]::ClientToScreen($h, [ref]$pt) | Out-Null
    $bmp = New-Object System.Drawing.Bitmap($r.R, $r.B); $g = [System.Drawing.Graphics]::FromImage($bmp); $g.CopyFromScreen($pt.X, $pt.Y, 0, 0, $bmp.Size)
    $bmp.Save($s.Substring(5), [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose(); continue
  }
  $hold = 130; if ($s -like "hold:*") { $q = $s.Split(":"); $s = $q[1]; $hold = [int]([double]$q[2] * 1000) }
  $k = [byte]$vk[$s]; $sc = [byte][W]::MapVirtualKey($k, 0); $ext = if ($s -in 'UP', 'DOWN', 'LEFT', 'RIGHT') { 1 } else { 0 }
  [W]::keybd_event($k, $sc, $ext, [UIntPtr]::Zero); Start-Sleep -Milliseconds $hold; [W]::keybd_event($k, $sc, ($ext -bor 2), [UIntPtr]::Zero); Start-Sleep -Milliseconds 250
}
