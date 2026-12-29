[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$checks = @(
    'validate-powershell.ps1',
    'validate-agents.ps1',
    'validate-agent-sync.ps1',
    'validate-skills.ps1',
    'validate-skills-regression.ps1',
    'validate-enterprise-ui-default.ps1',
    'validate-optional-modules.ps1',
    'validate-optional-install.ps1',
    'validate-handoff-contract.ps1',
    'validate-workspace-guidance.ps1',
    'validate-links.ps1'
)

foreach ($check in $checks) {
    Write-Host "Running $check"
    & (Join-Path $PSScriptRoot $check)
}

Write-Host 'Running mandatory obligation checks'
$python = Get-Command python, python3 -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $python) { throw 'Python 3 is required for the mandatory obligation checks.' }
& $python.Source -B (Join-Path $PSScriptRoot 'validate-obligations.py')
if ($LASTEXITCODE -ne 0) { throw 'Mandatory obligation checks failed.' }

Write-Host 'All toolkit validation checks passed.'
