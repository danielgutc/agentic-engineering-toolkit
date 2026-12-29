[CmdletBinding()]
param()
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$skill = Get-Content -LiteralPath (Join-Path $root '.agents/skills/enterprise-ui-design/SKILL.md') -Raw
$readme = Get-Content -LiteralPath (Join-Path $root 'README.md') -Raw
$checks = @(
    @{ Text = $skill; Pattern = '(?i)new enterprise UI[^.]*default[^.]*React[^.]*TypeScript[^.]*Cloudscape[^.]*unless[^.]*explicit project decision or user choice[^.]*another stack'; Label = 'Skill: full default stack and project/user overrides in one sentence' },
    @{ Text = $readme; Pattern = '(?i)new enterprise UI[^.]*default[^.]*React[^.]*TypeScript[^.]*Cloudscape[^.]*unless[^.]*explicit project decision or user choice[^.]*another stack'; Label = 'README: full default stack and project/user overrides in one sentence' },
    @{ Text = $skill; Pattern = '(?i)backend stack alone does not establish an existing UI'; Label = 'Skill: backend alone is not an existing UI' },
    @{ Text = $readme; Pattern = '(?i)backend stack alone does not establish an existing UI'; Label = 'README: backend alone is not an existing UI' },
    @{ Text = $skill; Pattern = '(?i)existing UI[^.]*use its established stack and components[^.]*migration requires approval'; Label = 'Skill: preserve existing UI stack and require migration approval' },
    @{ Text = $readme; Pattern = '(?i)existing UIs retain their established stack unless migration is approved'; Label = 'README: preserve existing UI stack and require migration approval' },
    @{ Text = $skill; Pattern = '(?i)handoff[^\r\n]*evidence[^\r\n]*React[^\r\n]*TypeScript[^\r\n]*Cloudscape[^\r\n]*theme[^\r\n]*independent reviewer[^\r\n]*verification'; Label = 'Skill: stack and theme evidence for independent verification in handoff' },
    @{ Text = $readme; Pattern = '(?i)handoff[^.]*evidence[^.]*stack[^.]*theme[^.]*independent verification'; Label = 'README: stack and theme evidence for independent verification' }
)
foreach ($check in $checks) {
    if ($check.Text -notmatch $check.Pattern) { throw "Missing enterprise UI guidance: $($check.Label)" }
}
Write-Host 'Enterprise UI default guidance checks passed.'
