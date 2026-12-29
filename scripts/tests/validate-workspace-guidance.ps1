[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repositoryRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$assetRoot = Join-Path $repositoryRoot '.agents/skills/dotnet-project-structure/assets'
$propsPath = Join-Path $assetRoot 'Directory.Build.props'
$ignorePath = Join-Path $assetRoot 'gitignore.fragment'
$stylePath = Join-Path $repositoryRoot '.agents/skills/csharp-implementation/assets/editorconfig.fragment'

[xml] $props = Get-Content -LiteralPath $propsPath -Raw
$propertyGroups = @($props.Project.PropertyGroup)
$useArtifactsOutput = @($propertyGroups.UseArtifactsOutput | Where-Object { $_ })
$artifactsPaths = @($propertyGroups.ArtifactsPath | Where-Object { $_ })
$expectedArtifactsPath = '$(MSBuildThisFileDirectory)artifacts'
$errors = [System.Collections.Generic.List[string]]::new()

if ($useArtifactsOutput.Count -ne 1 -or [string] $useArtifactsOutput[0] -cne 'true') {
    $errors.Add('Directory.Build.props must enable UseArtifactsOutput exactly once.')
}

if ($artifactsPaths.Count -ne 1 -or [string] $artifactsPaths[0] -cne $expectedArtifactsPath) {
    $errors.Add("Directory.Build.props must anchor ArtifactsPath to '$expectedArtifactsPath'.")
}

$ignoreRules = @(
    Get-Content -LiteralPath $ignorePath |
        ForEach-Object { $_.Trim() } |
        Where-Object { $_ -and -not $_.StartsWith('#') }
)
if ($ignoreRules.Count -ne 1 -or $ignoreRules[0] -cne '/artifacts/') {
    $errors.Add('The workspace-local gitignore fragment must contain only the anchored /artifacts/ rule.')
}

$styleRules = @(
    Get-Content -LiteralPath $stylePath |
        ForEach-Object { $_.Trim() } |
        Where-Object { $_ -and $_ -notmatch '^[#;]' }
)
if ($styleRules.Count -eq 0 -or $styleRules[0] -ne '[*.cs]' -or @($styleRules -match '^\[').Count -ne 1 -or $styleRules -match '^root\s*=') {
    $errors.Add('The explicit typing fragment must be scoped to C# files without overriding EditorConfig inheritance.')
}
$expectedSettings = @{
    'csharp_style_var_for_built_in_types' = 'false'
    'csharp_style_var_when_type_is_apparent' = 'false'
    'csharp_style_var_elsewhere' = 'false'
    'dotnet_diagnostic.IDE0008.severity' = 'warning'
}
foreach ($key in $expectedSettings.Keys) {
    $values = @($styleRules -match ('^' + [regex]::Escape($key) + '\s*=') -replace '^[^=]+=\s*', '')
    if ($values.Count -ne 1 -or $values[0] -ne $expectedSettings[$key]) {
        $errors.Add("The C# fragment must set $key to $($expectedSettings[$key]) exactly once.")
    }
}

# Check the actual paths in the published example. Prompts in skill-scenarios.md cover when to use it.
$layoutPath = Join-Path $repositoryRoot '.agents/skills/implementation-workspace-layout/SKILL.md'
$layout = Get-Content -LiteralPath $layoutPath -Raw
$trees = @([regex]::Matches($layout, '(?ms)^```text\r?\n(.*?)^```') |
    ForEach-Object { $_.Groups[1].Value } |
    Where-Object { $_ -cmatch '(?m)^src/(backend|frontend)/' })
if ($trees.Count -ne 1) {
    $errors.Add('Expected a single full-stack workspace example with sibling source paths.')
} else {
    $paths = @($trees[0] -split '\r?\n' | ForEach-Object { ($_ -split '\s+#', 2)[0].Trim() } | Where-Object { $_ })
    foreach ($path in @('src/backend/', 'src/frontend/', 'tests/acceptance/', 'poc/')) {
        if ($paths -cnotcontains $path) {
            $errors.Add("Missing or incorrectly cased workspace path '$path'.")
        }
    }
    if ($paths -match '^code/|^src/poc/|^(backend|frontend)/') {
        $errors.Add('The single-application example contains a conflicting source or experiment root.')
    }
}

if ($errors.Count -gt 0) {
    throw "Workspace guidance validation failed:`n- $($errors -join "`n- ")"
}

Write-Host 'Validated full-stack layout paths, .NET artifacts and C# explicit typing settings.'
