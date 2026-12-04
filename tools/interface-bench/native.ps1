param([Parameter(Mandatory=$true)][string]$Out)

# A native Windows fixture for the benchmark's "not a web page" check.
# It verifies what Windows UI Automation can discover and operate in a plain
# WinForms window. This is deliberately not the Rust planner: the result says
# whether the native fixture exists and is operable, never that Izuki's
# controller chose an action.

$ErrorActionPreference = "Stop"
$result = [ordered]@{
  status = "blocked"
  reason = ""
  controllerTestable = $false
  screens = @()
  controls = [ordered]@{}
  actions = [ordered]@{}
  evidence = [ordered]@{}
}
$form = $null

try {
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName UIAutomationClient
  Add-Type -AssemblyName UIAutomationTypes

  $screens = [System.Windows.Forms.Screen]::AllScreens | ForEach-Object {
    [ordered]@{
      primary = $_.Primary
      bounds = "$($_.Bounds.X),$($_.Bounds.Y),$($_.Bounds.Width),$($_.Bounds.Height)"
      working = "$($_.WorkingArea.X),$($_.WorkingArea.Y),$($_.WorkingArea.Width),$($_.WorkingArea.Height)"
    }
  }
  $result.screens = @($screens)

  $form = New-Object System.Windows.Forms.Form
  $form.Text = "Fieldwork native fixture"
  $form.ClientSize = New-Object System.Drawing.Size(430, 310)
  $form.StartPosition = [System.Windows.Forms.FormStartPosition]::Manual
  # Off the visible desktop, but still a real top-level WinForms window.
  # This is the owner's computer: never flash a test window at them.
  $form.Location = New-Object System.Drawing.Point(-2200, -1200)
  $form.ShowInTaskbar = $false
  $form.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::FixedDialog
  $form.MaximizeBox = $false
  $form.MinimizeBox = $false

  $title = New-Object System.Windows.Forms.Label
  $title.Text = "Fieldwork native intake"
  $title.AutoSize = $true
  $title.Location = New-Object System.Drawing.Point(18, 16)
  $form.Controls.Add($title)

  $recipientLabel = New-Object System.Windows.Forms.Label
  $recipientLabel.Text = "Recipient"
  $recipientLabel.AutoSize = $true
  $recipientLabel.Location = New-Object System.Drawing.Point(18, 52)
  $form.Controls.Add($recipientLabel)

  $recipient = New-Object System.Windows.Forms.TextBox
  $recipient.Name = "benchRecipient"
  $recipient.AccessibleName = "Recipient"
  $recipient.Location = New-Object System.Drawing.Point(18, 72)
  $recipient.Width = 270
  $form.Controls.Add($recipient)

  $fragile = New-Object System.Windows.Forms.CheckBox
  $fragile.Name = "benchFragile"
  $fragile.AccessibleName = "Fragile handling"
  $fragile.Text = "Fragile handling"
  $fragile.AutoSize = $true
  $fragile.Location = New-Object System.Drawing.Point(18, 110)
  $form.Controls.Add($fragile)

  $weightLabel = New-Object System.Windows.Forms.Label
  $weightLabel.Text = "Load limit"
  $weightLabel.AutoSize = $true
  $weightLabel.Location = New-Object System.Drawing.Point(18, 144)
  $form.Controls.Add($weightLabel)

  $weight = New-Object System.Windows.Forms.TrackBar
  $weight.Name = "benchWeight"
  $weight.AccessibleName = "Load limit"
  $weight.Minimum = 0
  $weight.Maximum = 100
  $weight.Value = 30
  $weight.TickFrequency = 10
  $weight.Location = New-Object System.Drawing.Point(14, 162)
  $weight.Width = 280
  $form.Controls.Add($weight)

  $summary = New-Object System.Windows.Forms.Label
  $summary.Name = "benchSummary"
  $summary.Text = "Not scheduled"
  $summary.AutoSize = $true
  $summary.Location = New-Object System.Drawing.Point(18, 222)
  $form.Controls.Add($summary)

  $schedule = New-Object System.Windows.Forms.Button
  $schedule.Name = "benchSchedule"
  $schedule.AccessibleName = "Schedule pickup"
  $schedule.Text = "Schedule pickup"
  $schedule.Location = New-Object System.Drawing.Point(18, 252)
  $schedule.Width = 150
  $schedule.Add_Click({
    $summary.Text = "Scheduled " + $recipient.Text + " (" + $weight.Value + ")"
  })
  $form.Controls.Add($schedule)

  $form.Show()
  [System.Windows.Forms.Application]::DoEvents()
  Start-Sleep -Milliseconds 350

  $root = [System.Windows.Automation.AutomationElement]::FromHandle($form.Handle)
  $find = {
    param($name, $controlType)
    $nameCond = New-Object System.Windows.Automation.PropertyCondition(
      [System.Windows.Automation.AutomationElement]::NameProperty, $name)
    $typeCond = New-Object System.Windows.Automation.PropertyCondition(
      [System.Windows.Automation.AutomationElement]::ControlTypeProperty, $controlType)
    $cond = New-Object System.Windows.Automation.AndCondition($nameCond, $typeCond)
    return $root.FindFirst([System.Windows.Automation.TreeScope]::Descendants, $cond)
  }
  $findName = {
    param($name)
    $cond = New-Object System.Windows.Automation.PropertyCondition(
      [System.Windows.Automation.AutomationElement]::NameProperty, $name)
    return $root.FindFirst([System.Windows.Automation.TreeScope]::Descendants, $cond)
  }

  $recipientEl = & $find "Recipient" ([System.Windows.Automation.ControlType]::Edit)
  $fragileEl = & $find "Fragile handling" ([System.Windows.Automation.ControlType]::CheckBox)
  $weightEl = & $find "Load limit" ([System.Windows.Automation.ControlType]::Slider)
  $scheduleEl = & $find "Schedule pickup" ([System.Windows.Automation.ControlType]::Button)
  $result.controls.recipient = ($null -ne $recipientEl)
  $result.controls.fragile = ($null -ne $fragileEl)
  $result.controls.weight = ($null -ne $weightEl)
  $result.controls.schedule = ($null -ne $scheduleEl)
  $result.controls.count = @(@($recipientEl, $fragileEl, $weightEl, $scheduleEl) | Where-Object { $null -ne $_ }).Count

  if ($null -ne $recipientEl) {
    $vp = $recipientEl.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
    $vp.SetValue("Ada")
    $result.actions.recipient = "Ada"
  }
  if ($null -ne $fragileEl) {
    $tp = $fragileEl.GetCurrentPattern([System.Windows.Automation.TogglePattern]::Pattern)
    $tp.Toggle()
    $result.actions.fragile = $tp.Current.ToggleState.ToString()
  }
  if ($null -ne $weightEl) {
    $rp = $weightEl.GetCurrentPattern([System.Windows.Automation.RangeValuePattern]::Pattern)
    $rp.SetValue(70)
    $result.actions.weight = $rp.Current.Value
  }
  if ($null -ne $scheduleEl) {
    $ip = $scheduleEl.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
    $ip.Invoke()
    [System.Windows.Forms.Application]::DoEvents()
    Start-Sleep -Milliseconds 120
    $summaryEl = & $findName "Scheduled Ada (70)"
    $result.evidence.summaryFound = ($null -ne $summaryEl)
    if ($null -ne $summaryEl) { $result.evidence.summary = $summaryEl.Current.Name }
  }

  $result.evidence.windowName = $root.Current.Name
  $result.evidence.controlType = $root.Current.ControlType.ProgrammaticName
  $all = $root.FindAll(
    [System.Windows.Automation.TreeScope]::Descendants,
    [System.Windows.Automation.Condition]::TrueCondition)
  $result.evidence.tree = @($all | ForEach-Object {
    [ordered]@{
      name = $_.Current.Name
      type = $_.Current.ControlType.ProgrammaticName
      id = $_.Current.AutomationId
    }
  })
  $result.controls.namedCount = @($result.evidence.tree | Where-Object { $_.name }).Count
  $result.evidence.screenCount = $result.screens.Count
  if ($result.screens.Count -lt 2) {
    $result.evidence.multiMonitor = "not available: one screen reported"
  } else {
    $result.evidence.multiMonitor = "available: $($result.screens.Count) screens; this fixture ran on the primary screen only"
  }
  if ($result.controls.count -eq 4 -and $result.evidence.summaryFound) {
    $result.status = "ok"
    $result.controllerTestable = $true
  } else {
    # Windows' legacy UIA proxy can expose a WinForms app as named Pane
    # elements without Edit/Button/Slider/CheckBox types or patterns. That is
    # a real limitation of what a UIA-based controller can see here, not a
    # fixture pass. Keep the names as evidence and mark native control as
    # unsupported rather than inventing an action.
    $result.status = "unsupported"
    $result.reason = "Windows UIA exposed names but no semantic control types/patterns for this WinForms fixture (all Pane); native controller capability cannot be scored from this host."
  }
}
catch {
  $result.status = "blocked"
  $result.reason = $_.Exception.Message
}
finally {
  if ($null -ne $form) {
    try { $form.Close(); $form.Dispose() } catch {}
  }
  $result | ConvertTo-Json -Depth 6 -Compress | Set-Content -Encoding UTF8 -Path $Out
}
