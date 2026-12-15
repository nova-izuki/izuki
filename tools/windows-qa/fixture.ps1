# Synthetic native Windows recorder QA fixture.
#
# Compiles tools/windows-qa/apps.cs into three offscreen WinForms processes with
# distinct process names (qacalc.exe, qanotes.exe, qaoverlay.exe), drives their
# real Win32 child controls with BM_CLICK / WM_SETTEXT messages (no mouse, no
# keyboard) and records:
#   - real Win32 foreground changes (which call was used, what actually changed)
#   - the synthetic input events for five recorder cases
#   - focus vs background start-to-first-action / total latency samples
#
# All text and controls are synthetic. It does not read, list or log the
# owner's windows, titles, process names or paths. Only the three fixture PIDs
# it started are stopped. Output JSON is sanitized by construction.
param(
    [string]$Out = "",
    [int]$Runs = 20,
    [int]$Warmups = 2
)

$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($Out)) {
    $Out = Join-Path ([System.IO.Path]::GetTempPath()) "izuki-windows-qa-output.json"
}
$SYNTHETIC_TEXT = "SYNTHETIC QA TEXT - never personal data"

Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using System.Text;
public static class QaWin {
    public delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc proc, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr parent, EnumProc proc, IntPtr lParam);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern IntPtr SetFocus(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);
    [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] public static extern void SwitchToThisWindow(IntPtr hWnd, bool fAltTab);
    [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessage(IntPtr hWnd, uint msg, IntPtr wParam, string lParam);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern IntPtr SendMessage(IntPtr hWnd, uint msg, IntPtr wParam, StringBuilder lParam);
    [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr hWnd, uint msg, IntPtr wParam, IntPtr lParam);

    public static string Title(IntPtr hWnd) {
        StringBuilder sb = new StringBuilder(512);
        GetWindowText(hWnd, sb, sb.Capacity);
        return sb.ToString();
    }
    public static string ClassOf(IntPtr hWnd) {
        StringBuilder sb = new StringBuilder(256);
        GetClassName(hWnd, sb, sb.Capacity);
        return sb.ToString();
    }
    public static IntPtr FindWindow(uint pid, string wantedTitle) {
        IntPtr found = IntPtr.Zero;
        EnumWindows(delegate(IntPtr h, IntPtr l) {
            uint p;
            GetWindowThreadProcessId(h, out p);
            if (p == pid && IsWindowVisible(h) && Title(h) == wantedTitle) {
                found = h;
                return false;
            }
            return true;
        }, IntPtr.Zero);
        return found;
    }
    public static IntPtr FindChildByText(IntPtr parent, string wanted) {
        IntPtr found = IntPtr.Zero;
        EnumChildWindows(parent, delegate(IntPtr h, IntPtr l) {
            if (Title(h) == wanted) { found = h; return false; }
            return true;
        }, IntPtr.Zero);
        return found;
    }
    public static IntPtr FindChildByClassPart(IntPtr parent, string part) {
        IntPtr found = IntPtr.Zero;
        EnumChildWindows(parent, delegate(IntPtr h, IntPtr l) {
            if (ClassOf(h).IndexOf(part, StringComparison.OrdinalIgnoreCase) >= 0) { found = h; return false; }
            return true;
        }, IntPtr.Zero);
        return found;
    }
    public static void ClickButton(IntPtr child) {
        // BM_CLICK: the app's own button press, no pointer or keyboard event.
        SendMessage(child, 0x00F5, IntPtr.Zero, IntPtr.Zero);
    }
    public static void SetText(IntPtr child, string text) {
        SendMessage(child, 0x000C, IntPtr.Zero, text); // WM_SETTEXT
    }
    public static string ReadText(IntPtr child) {
        StringBuilder sb = new StringBuilder(2048);
        SendMessage(child, 0x000D, (IntPtr)sb.Capacity, sb); // WM_GETTEXT
        return sb.ToString();
    }
}
"@

$script:RoleOrder = @("calc", "notes", "overlay")
$script:Windows = @{}
$script:ChildCache = @{}
$script:CalcDisplay = [IntPtr]::Zero
$script:NoteBox = [IntPtr]::Zero
$script:ActiveScenario = $null
$script:ScenarioSw = [System.Diagnostics.Stopwatch]::StartNew()
$script:ScenarioTitleBefore = ""
$script:StartedProcs = New-Object System.Collections.ArrayList
$script:TmpDir = $null
$script:OriginalForeground = [IntPtr]::Zero
$script:Cleanup = [ordered]@{ ownProcessesStopped = $false; foregroundRestored = $false }
$script:Scenarios = New-Object System.Collections.ArrayList

function NowMs {
    return [math]::Round($script:ScenarioSw.Elapsed.TotalMilliseconds, 1)
}

function Add-ScenarioEvent($Event) {
    if ($null -ne $script:ActiveScenario) {
        [void]$script:ActiveScenario.events.Add([pscustomobject]$Event)
    }
}

function Get-ButtonHandle {
    param([string]$Role, [string]$Name)
    $key = "$Role|$Name"
    if ($script:ChildCache.ContainsKey($key)) { return $script:ChildCache[$key] }
    $h = [QaWin]::FindChildByText($script:Windows[$Role].Hwnd, $Name)
    if ($h -eq [IntPtr]::Zero) { throw "Control '$Name' not found in $Role" }
    $script:ChildCache[$key] = $h
    return $h
}

function Get-ForegroundState {
    $h = [QaWin]::GetForegroundWindow()
    [uint32]$fgPid = 0
    $thread = [QaWin]::GetWindowThreadProcessId($h, [ref]$fgPid)
    $app = "other"
    foreach ($role in $script:RoleOrder) {
        $w = $script:Windows[$role]
        if ($null -ne $w -and $w.Pid -eq [int]$fgPid) { $app = $w.Process; break }
    }
    return @{ Hwnd = $h; ThreadId = [uint32]$thread; Pid = [int]$fgPid; App = $app }
}

function Focus-Target {
    param([string]$Role)
    $w = $script:Windows[$Role]
    $target = $w.Hwnd
    [void][QaWin]::SetForegroundWindow($target)
    $method = "SetForegroundWindow"
    $state = Get-ForegroundState
    if ($state.Hwnd -ne $target) {
        $fg = $state
        $curThread = [QaWin]::GetCurrentThreadId()
        if ($fg.ThreadId -ne 0 -and $fg.ThreadId -ne $curThread) {
            [void][QaWin]::AttachThreadInput($curThread, $fg.ThreadId, $true)
        }
        [void][QaWin]::ShowWindow($target, 5)
        [void][QaWin]::BringWindowToTop($target)
        [void][QaWin]::SetForegroundWindow($target)
        [void][QaWin]::SetFocus($target)
        if ($fg.ThreadId -ne 0 -and $fg.ThreadId -ne $curThread) {
            [void][QaWin]::AttachThreadInput($curThread, $fg.ThreadId, $false)
        }
        $method = "AttachThreadInput+SetForegroundWindow"
        $state = Get-ForegroundState
    }
    if ($state.Hwnd -ne $target) {
        [QaWin]::SwitchToThisWindow($target, $true)
        $method = "SwitchToThisWindow"
        $state = Get-ForegroundState
    }
    $deadline = [DateTime]::UtcNow.AddMilliseconds(60)
    while ($state.Hwnd -ne $target -and [DateTime]::UtcNow -lt $deadline) {
        Start-Sleep -Milliseconds 1
        $state = Get-ForegroundState
    }
    $moved = ($state.Hwnd -eq $target)
    $ev = [ordered]@{
        atMs = NowMs
        type = "focus"
        want = $w.Process
        method = $method
        moved = $moved
        actual = $state.App
    }
    Add-ScenarioEvent $ev
    return [pscustomobject]$ev
}

function Click-Control {
    param([string]$Role, [string]$Name)
    $w = $script:Windows[$Role]
    $child = Get-ButtonHandle -Role $Role -Name $Name
    [QaWin]::ClickButton($child)
    $fg = (Get-ForegroundState).App
    $ev = [ordered]@{
        atMs = NowMs
        type = "click"
        app = $w.Process
        control = $Name
        kind = "button"
        foreground = $fg
        via = "win32-bm-click"
    }
    Add-ScenarioEvent $ev
    return [pscustomobject]$ev
}

function Set-SyntheticNote {
    param([string]$Text)
    $w = $script:Windows["notes"]
    [QaWin]::SetText($script:NoteBox, $Text)
    $readBack = [QaWin]::ReadText($script:NoteBox)
    if ($readBack -ne $Text) { throw "Synthetic note was not set (read back '$readBack')" }
    $fg = (Get-ForegroundState).App
    $ev = [ordered]@{
        atMs = NowMs
        type = "type"
        app = $w.Process
        field = "Synthetic note"
        text = $Text
        foreground = $fg
        via = "win32-wm-settext"
    }
    Add-ScenarioEvent $ev
    return [pscustomobject]$ev
}

function Get-ResultValue {
    return [string][QaWin]::Title($script:CalcDisplay)
}

function Get-CalcTitle {
    return [string][QaWin]::Title($script:Windows["calc"].Hwnd)
}

function Wait-Result {
    param([string]$Expected, [int]$TimeoutMs = 600)
    $deadline = [DateTime]::UtcNow.AddMilliseconds($TimeoutMs)
    while ($true) {
        $value = Get-ResultValue
        if ($value -eq $Expected) { return }
        if ([DateTime]::UtcNow -ge $deadline) { throw "Result did not become '$Expected' (saw '$value')" }
        Start-Sleep -Milliseconds 1
    }
}

function Wait-CalcTitle {
    param([string]$Expected, [int]$TimeoutMs = 600)
    $deadline = [DateTime]::UtcNow.AddMilliseconds($TimeoutMs)
    while ($true) {
        $value = Get-CalcTitle
        if ($value -eq $Expected) { return }
        if ([DateTime]::UtcNow -ge $deadline) { throw "Calc title did not become '$Expected' (saw '$value')" }
        Start-Sleep -Milliseconds 1
    }
}

function Reset-Apps {
    # Clears the calculator and note box while no scenario is recording.
    $savedScenario = $script:ActiveScenario
    $script:ActiveScenario = $null
    try {
        [QaWin]::ClickButton((Get-ButtonHandle -Role "calc" -Name "Clear"))
        Wait-Result -Expected "0"
        Wait-CalcTitle -Expected "QA Calculator (synthetic)"
        [QaWin]::SetText($script:NoteBox, "")
    } finally {
        $script:ActiveScenario = $savedScenario
    }
}

function New-Scenario {
    param([string]$Id, [string]$Title)
    Reset-Apps
    $script:ScenarioTitleBefore = Get-CalcTitle
    $script:ScenarioSw = [System.Diagnostics.Stopwatch]::StartNew()
    $s = [pscustomobject]@{
        id = $Id
        title = $Title
        events = (New-Object System.Collections.ArrayList)
        result = $null
    }
    $script:ActiveScenario = $s
    return $s
}

function Complete-Scenario {
    param($Scenario)
    $titleAfter = Get-CalcTitle
    $display = Get-ResultValue
    $fgStop = (Get-ForegroundState).App
    $Scenario.result = [pscustomobject]@{
        titleBefore = $script:ScenarioTitleBefore
        titleAfter = $titleAfter
        display = $display
        foregroundAtStop = $fgStop
        durationMs = NowMs
    }
    $script:ActiveScenario = $null
    [void]$script:Scenarios.Add($Scenario)
}

function Restore-OriginalForeground {
    param([IntPtr]$Original)
    if ($Original -eq [IntPtr]::Zero -or -not [QaWin]::IsWindow($Original)) { return $false }
    $state = Get-ForegroundState
    if ($state.Hwnd -eq $Original) { return $true }
    [void][QaWin]::SetForegroundWindow($Original)
    $deadline = [DateTime]::UtcNow.AddMilliseconds(40)
    while ($state.Hwnd -ne $Original -and [DateTime]::UtcNow -lt $deadline) {
        Start-Sleep -Milliseconds 2
        $state = Get-ForegroundState
    }
    if ($state.Hwnd -ne $Original) {
        $curThread = [QaWin]::GetCurrentThreadId()
        if ($state.ThreadId -ne 0 -and $state.ThreadId -ne $curThread) {
            [void][QaWin]::AttachThreadInput($curThread, $state.ThreadId, $true)
        }
        [void][QaWin]::BringWindowToTop($Original)
        [void][QaWin]::SetForegroundWindow($Original)
        if ($state.ThreadId -ne 0 -and $state.ThreadId -ne $curThread) {
            [void][QaWin]::AttachThreadInput($curThread, $state.ThreadId, $false)
        }
        $deadline = [DateTime]::UtcNow.AddMilliseconds(60)
        while ($state.Hwnd -ne $Original -and [DateTime]::UtcNow -lt $deadline) {
            Start-Sleep -Milliseconds 2
            $state = Get-ForegroundState
        }
    }
    if ($state.Hwnd -ne $Original) {
        [QaWin]::SwitchToThisWindow($Original, $true)
        $deadline = [DateTime]::UtcNow.AddMilliseconds(80)
        while ($state.Hwnd -ne $Original -and [DateTime]::UtcNow -lt $deadline) {
            Start-Sleep -Milliseconds 2
            $state = Get-ForegroundState
        }
    }
    return ($state.Hwnd -eq $Original)
}

$latency = [ordered]@{}

try {
    # Capture the foreground window before any fixture window exists, so cleanup
    # can give focus back to whatever the person was using. It is never logged.
    $script:OriginalForeground = [QaWin]::GetForegroundWindow()
    $script:TmpDir = Join-Path ([System.IO.Path]::GetTempPath()) ("izuki-windows-qa-" + [guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Path $script:TmpDir -Force | Out-Null

    # Compile the fixture once, then give each role a distinct process name.
    $csc = Join-Path $env:WINDIR "Microsoft.NET\Framework64\v4.0.30319\csc.exe"
    if (-not (Test-Path -LiteralPath $csc)) {
        $csc = Join-Path $env:WINDIR "Microsoft.NET\Framework\v4.0.30319\csc.exe"
    }
    if (-not (Test-Path -LiteralPath $csc)) { throw "C# compiler (csc.exe) not found" }
    $appExe = Join-Path $script:TmpDir "qaapp.exe"
    $src = Join-Path $PSScriptRoot "apps.cs"
    & $csc /nologo /target:winexe /optimize+ "/out:$appExe" /r:System.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll $src | Out-Null
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $appExe)) { throw "Could not compile synthetic fixture" }
    $names = @{ calc = "qacalc"; notes = "qanotes"; overlay = "qaoverlay" }
    $titles = @{ calc = "QA Calculator (synthetic)"; notes = "QA Notes (synthetic)"; overlay = "QA Overlay (synthetic)" }
    foreach ($role in $script:RoleOrder) {
        $exe = Join-Path $script:TmpDir ($names[$role] + ".exe")
        Copy-Item -LiteralPath $appExe -Destination $exe
        $proc = Start-Process -FilePath $exe -ArgumentList @("--role", $role) -WorkingDirectory $script:TmpDir -PassThru
        [void]$script:StartedProcs.Add($proc)
        $hwnd = [IntPtr]::Zero
        for ($i = 0; $i -lt 120; $i++) {
            if ($proc.HasExited) { throw "Synthetic app $role exited before its window appeared" }
            $hwnd = [QaWin]::FindWindow([uint32]$proc.Id, $titles[$role])
            if ($hwnd -ne [IntPtr]::Zero) { break }
            Start-Sleep -Milliseconds 40
        }
        if ($hwnd -eq [IntPtr]::Zero) { throw "Synthetic window did not appear for $role" }
        $script:Windows[$role] = @{ Proc = $proc; Pid = [int]$proc.Id; Hwnd = $hwnd; Process = $names[$role] + ".exe" }
    }

    $script:CalcDisplay = [QaWin]::FindChildByClassPart($script:Windows["calc"].Hwnd, "STATIC")
    $script:NoteBox = [QaWin]::FindChildByClassPart($script:Windows["notes"].Hwnd, "EDIT")
    if ($script:CalcDisplay -eq [IntPtr]::Zero) { throw "Synthetic Calculator result control not found" }
    if ($script:NoteBox -eq [IntPtr]::Zero) { throw "Synthetic Notes text box not found" }

    # ---- case: unrelated app input, window changes, synthetic Done click ----
    $s = New-Scenario "unrelated-input" "Calculator 4 + 2 = 6 mixed with synthetic Notes typing, window changes and a synthetic recorder Done click"
    $null = Focus-Target "calc"
    Click-Control "calc" "4" | Out-Null; Wait-Result "4"
    Click-Control "calc" "+" | Out-Null; Wait-Result "4 +"
    Click-Control "calc" "2" | Out-Null; Wait-Result "4 + 2"
    Click-Control "calc" "=" | Out-Null; Wait-Result "6"
    Start-Sleep -Milliseconds 12
    $null = Focus-Target "notes"
    Set-SyntheticNote $SYNTHETIC_TEXT | Out-Null
    Start-Sleep -Milliseconds 8
    Click-Control "notes" "Append synthetic line" | Out-Null
    Start-Sleep -Milliseconds 12
    $null = Focus-Target "overlay"
    Click-Control "overlay" "Done" | Out-Null
    Complete-Scenario $s

    # ---- case: rapid focus changes ----
    $s = New-Scenario "rapid-focus-changes" "Rapid synthetic foreground changes between Calculator clicks"
    $null = Focus-Target "calc"
    Click-Control "calc" "4" | Out-Null; Wait-Result "4"
    $null = Focus-Target "notes"; Start-Sleep -Milliseconds 6
    $null = Focus-Target "overlay"; Start-Sleep -Milliseconds 6
    $null = Focus-Target "calc"; Click-Control "calc" "+" | Out-Null; Wait-Result "4 +"
    $null = Focus-Target "overlay"; Start-Sleep -Milliseconds 6
    $null = Focus-Target "notes"; Start-Sleep -Milliseconds 6
    $null = Focus-Target "calc"; Click-Control "calc" "2" | Out-Null; Wait-Result "4 + 2"
    $null = Focus-Target "notes"
    Set-SyntheticNote $SYNTHETIC_TEXT | Out-Null
    Click-Control "notes" "Append synthetic line" | Out-Null
    $null = Focus-Target "overlay"; Start-Sleep -Milliseconds 6
    $null = Focus-Target "calc"; Start-Sleep -Milliseconds 6
    Click-Control "calc" "=" | Out-Null; Wait-Result "6"
    $null = Focus-Target "overlay"
    Click-Control "overlay" "Done" | Out-Null
    Complete-Scenario $s

    # ---- case: repeated foregrounding of the chosen app ----
    $s = New-Scenario "repeated-foregrounding" "Calculator foregrounded repeatedly, with synthetic Notes clicks between each round"
    $null = Focus-Target "calc"
    Click-Control "calc" "4" | Out-Null; Wait-Result "4"
    $null = Focus-Target "notes"; Click-Control "notes" "Append synthetic line" | Out-Null
    $null = Focus-Target "calc"
    Click-Control "calc" "+" | Out-Null; Wait-Result "4 +"
    $null = Focus-Target "notes"; Click-Control "notes" "Append synthetic line" | Out-Null
    $null = Focus-Target "calc"
    Click-Control "calc" "2" | Out-Null; Wait-Result "4 + 2"
    $null = Focus-Target "notes"; Click-Control "notes" "Append synthetic line" | Out-Null
    $null = Focus-Target "calc"
    Click-Control "calc" "=" | Out-Null; Wait-Result "6"
    $null = Focus-Target "overlay"
    Click-Control "overlay" "Done" | Out-Null
    Complete-Scenario $s

    # ---- case: correct success (4 + 2 = 6 changes the window title) ----
    $s = New-Scenario "correct-success" "Calculator shows 6 and its window title becomes QA Calc result 6 (synthetic)"
    $null = Focus-Target "calc"
    Click-Control "calc" "4" | Out-Null; Wait-Result "4"
    Click-Control "calc" "+" | Out-Null; Wait-Result "4 +"
    Click-Control "calc" "2" | Out-Null; Wait-Result "4 + 2"
    Click-Control "calc" "=" | Out-Null; Wait-Result "6"
    Wait-CalcTitle "QA Calc result 6 (synthetic)"
    $null = Focus-Target "overlay"
    Click-Control "overlay" "Done" | Out-Null
    Complete-Scenario $s

    # ---- case: false success (4 + 3 = 7: a changed title, but the wrong outcome) ----
    $s = New-Scenario "false-success" "Calculator shows 7 instead of 6: a changed title must not count as success"
    $null = Focus-Target "calc"
    Click-Control "calc" "4" | Out-Null; Wait-Result "4"
    Click-Control "calc" "+" | Out-Null; Wait-Result "4 +"
    Click-Control "calc" "3" | Out-Null; Wait-Result "4 + 3"
    Click-Control "calc" "=" | Out-Null; Wait-Result "7"
    Wait-CalcTitle "QA Calc result 7 (synthetic)"
    $null = Focus-Target "overlay"
    Click-Control "overlay" "Done" | Out-Null
    Complete-Scenario $s

    # ---- latency: start to first accepted action and total, focus vs background ----
    # start: harness begins the trial (focus mode includes bringing Calculator
    #        to the foreground and confirming it; background mode leaves Notes
    #        in the foreground for the whole trial)
    # first action: Win32 BM_CLICK activation of "4" completes and "4" is read
    # total: "=" completes, "6" and the result window title are read
    $latencyDefs = [ordered]@{
        run = "Both modes run the same 4 + 2 = 6 sequence on the same synthetic native controls."
        focus = "Both modes start with synthetic Notes in the Windows foreground. In focus mode the timer starts before Calculator is brought to the foreground; the foreground call and its settle wait are inside start-to-first-action."
        background = "Both modes start with synthetic Notes in the Windows foreground. In background mode Notes stays foreground for the whole trial; Calculator is activated in the background with Win32 control messages (no pointer or keyboard input)."
        startToFirstActionMs = "Stopwatch from trial start to the first accepted action ('4' pressed with BM_CLICK and visible in the result control)."
        totalMs = "Stopwatch from trial start to the completed '4 + 2 = 6' result and window title."
    }
    function Measure-Mode {
        param([string]$Mode, [int]$Count, [int]$Warm)
        $samples = New-Object System.Collections.ArrayList
        for ($i = 0; $i -lt ($Count + $Warm); $i++) {
            Reset-Apps
            # Same starting foreground for both modes (not measured).
            $null = Focus-Target "notes"
            Start-Sleep -Milliseconds 15
            $sw = [System.Diagnostics.Stopwatch]::StartNew()
            if ($Mode -eq "focus") { $null = Focus-Target "calc" }
            [QaWin]::ClickButton((Get-ButtonHandle -Role "calc" -Name "4"))
            Wait-Result -Expected "4"
            $firstMs = $sw.Elapsed.TotalMilliseconds
            $fgAtFirst = (Get-ForegroundState).App
            [QaWin]::ClickButton((Get-ButtonHandle -Role "calc" -Name "+"))
            Wait-Result -Expected "4 +"
            [QaWin]::ClickButton((Get-ButtonHandle -Role "calc" -Name "2"))
            Wait-Result -Expected "4 + 2"
            [QaWin]::ClickButton((Get-ButtonHandle -Role "calc" -Name "="))
            Wait-Result -Expected "6"
            Wait-CalcTitle -Expected "QA Calc result 6 (synthetic)"
            $totalMs = $sw.Elapsed.TotalMilliseconds
            $fgAtStop = (Get-ForegroundState).App
            if ($i -ge $Warm) {
                [void]$samples.Add([pscustomobject]@{
                    startToFirstMs = [math]::Round($firstMs, 1)
                    totalMs = [math]::Round($totalMs, 1)
                    foregroundAtFirst = $fgAtFirst
                    foregroundAtStop = $fgAtStop
                })
            }
        }
        return $samples
    }
    $focusSamples = Measure-Mode -Mode "focus" -Count $Runs -Warm $Warmups
    $bgSamples = Measure-Mode -Mode "background" -Count $Runs -Warm $Warmups

    $latency = [ordered]@{
        definitions = $latencyDefs
        runsPerMode = $Runs
        warmupsDiscarded = $Warmups
        focus = [ordered]@{ samples = $focusSamples }
        background = [ordered]@{ samples = $bgSamples }
    }

    $output = [ordered]@{
        schema = "izuki-windows-qa-recorder/1"
        generatedAt = [DateTime]::UtcNow.ToString("o")
        syntheticOnly = $true
        fixture = [ordered]@{
            kind = "WinForms native offscreen windows, Win32 BM_CLICK/WM_SETTEXT control messages, Win32 foreground calls"
            apps = @("qacalc.exe", "qanotes.exe", "qaoverlay.exe")
            syntheticText = $SYNTHETIC_TEXT
            noMouseOrKeyboardInput = $true
            personalWindowsRead = $false
            notes = "qaoverlay.exe is a synthetic stand-in for Izuki's own recorder panel. All windows are placed at (-3200,-2600)."
        }
        scenarios = $script:Scenarios
        latency = $latency
    }
}
finally {
    foreach ($proc in $script:StartedProcs) {
        try {
            if ($null -ne $proc -and -not $proc.HasExited) {
                Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
                [void]$proc.WaitForExit(3000)
            }
        } catch { }
    }
    Start-Sleep -Milliseconds 150
    $script:Cleanup.ownProcessesStopped = $true
    if ($script:OriginalForeground -ne [IntPtr]::Zero) {
        try { $script:Cleanup.foregroundRestored = Restore-OriginalForeground -Original $script:OriginalForeground } catch { $script:Cleanup.foregroundRestored = $false }
    }
    if ($script:TmpDir -and (Test-Path -LiteralPath $script:TmpDir)) {
        try { Remove-Item -LiteralPath $script:TmpDir -Recurse -Force -ErrorAction SilentlyContinue } catch { }
    }
}

$output["cleanup"] = $script:Cleanup
$json = $output | ConvertTo-Json -Depth 12
[System.IO.File]::WriteAllText($Out, $json, (New-Object System.Text.UTF8Encoding($false)))
Write-Output ("WROTE " + $Out)
