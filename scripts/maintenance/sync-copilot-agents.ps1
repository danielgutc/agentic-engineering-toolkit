[CmdletBinding(SupportsShouldProcess)]
param(
    [switch] $Check
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repositoryRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$codexAgentRoot = Join-Path $repositoryRoot '.codex/agents'
$copilotAgentRoot = Join-Path $repositoryRoot '.github/agents'

$startMarker = '<!-- BEGIN shared-rules -->'
$endMarker = '<!-- END shared-rules -->'
$sharedRules = [IO.File]::ReadAllText((Join-Path $repositoryRoot 'instructions/shared-rules.md')).Replace("`r`n", "`n").TrimEnd("`n")
if ([string]::IsNullOrWhiteSpace($sharedRules) -or $sharedRules.Contains($startMarker) -or $sharedRules.Contains($endMarker)) {
    throw 'instructions/shared-rules.md must contain instruction text and no synchronization markers.'
}

function Set-SharedBlock {
    param([string] $Content, [string] $Rules, [string] $Source)

    $lines = $Content.Split("`n")
    $start = [Array]::IndexOf($lines, $startMarker)
    $end = [Array]::IndexOf($lines, $endMarker)
    if ($start -lt 0 -or $end -le $start -or
        $start -ne [Array]::LastIndexOf($lines, $startMarker) -or $end -ne [Array]::LastIndexOf($lines, $endMarker)) {
        throw "Expected one ordered pair of shared-rules marker lines in $Source. Restore the markers and run ./scripts/maintenance/sync-copilot-agents.ps1."
    }

    $prefix = $lines[0..$start] -join "`n"
    $suffix = $lines[$end..($lines.Length - 1)] -join "`n"
    return "$prefix`n$Rules`n$suffix"
}

function Get-TomlStringValue {
    param(
        [Parameter(Mandatory)]
        [string] $Content,

        [Parameter(Mandatory)]
        [string] $Key,

        [switch] $Optional
    )

    $pattern = '(?m)^{0}\s*=\s*"(?<value>[^"]*)"\s*$' -f [regex]::Escape($Key)
    $match = [regex]::Match($Content, $pattern)
    if (-not $match.Success) {
        if ($Optional) {
            return $null
        }

        throw "Unable to read '$Key' from a Codex agent definition."
    }

    return $match.Groups['value'].Value
}

function ConvertTo-YamlString {
    param(
        [Parameter(Mandatory)]
        [string] $Value
    )

    return "'" + $Value.Replace("'", "''") + "'"
}

function Get-CopilotAgentContent {
    param(
        [Parameter(Mandatory)]
        [System.IO.FileInfo] $CodexAgent,
        [string] $Content,
        [string] $Instructions
    )

    $description = Get-TomlStringValue -Content $content -Key 'description'
    $model = Get-TomlStringValue -Content $content -Key 'model'
    $reasoningEffort = Get-TomlStringValue -Content $content -Key 'model_reasoning_effort' -Optional
    $canonicalSource = ".codex/agents/$($CodexAgent.Name)"
    $lines = @(
        '---'
        "name: $(ConvertTo-YamlString -Value $CodexAgent.BaseName)"
        "description: $(ConvertTo-YamlString -Value $description)"
        "tools: ['*']"
        'include-custom-instructions: true'
    )
    if ($null -ne $reasoningEffort) {
        $lines += "reasoningEffort: $(ConvertTo-YamlString -Value $reasoningEffort)"
    }
    $lines += @(
        'metadata:'
        "  canonical-source: $(ConvertTo-YamlString -Value $canonicalSource)"
        "  canonical-model: $(ConvertTo-YamlString -Value $model)"
        '---'
        ''
        $instructions
        ''
    )

    return $lines -join "`n"
}

$codexAgents = @(Get-ChildItem -LiteralPath $codexAgentRoot -File -Filter '*.toml' | Sort-Object Name)
$expectedFiles = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
$errors = [System.Collections.Generic.List[string]]::new()

# Compute all intended content before writing so a malformed source cannot cause a partial sync.
$outputs = [ordered]@{}
foreach ($relativePath in '.codex/AGENTS.md', '.github/copilot-instructions.md') {
    $path = Join-Path $repositoryRoot $relativePath
    $content = [IO.File]::ReadAllText($path).Replace("`r`n", "`n")
    $outputs[$path] = Set-SharedBlock $content $sharedRules $relativePath
}

# developer_instructions uses a TOML multiline basic string. Encode the rule for
# Codex and use the original Markdown for Copilot.
$tomlRules = $sharedRules.Replace('\', '\\').Replace('"', '\"')
foreach ($codexAgent in $codexAgents) {
    $targetName = "$($codexAgent.BaseName).agent.md"
    [void] $expectedFiles.Add($targetName)
    $targetPath = Join-Path $copilotAgentRoot $targetName
    $content = [IO.File]::ReadAllText($codexAgent.FullName).Replace("`r`n", "`n")
    $instructionsMatch = [regex]::Match(
        $content,
        '(?ms)^developer_instructions\s*=\s*"""\r?\n(?<value>.*?)\r?\n"""\s*$'
    )
    if (-not $instructionsMatch.Success) {
        throw "Unable to read developer_instructions from $($CodexAgent.Name)."
    }

    $body = $instructionsMatch.Groups['value']
    $tomlBody = Set-SharedBlock $body.Value $tomlRules $codexAgent.Name
    $outputs[$codexAgent.FullName] = $content.Remove($body.Index, $body.Length).Insert($body.Index, $tomlBody)
    $markdownBody = Set-SharedBlock $body.Value $sharedRules $codexAgent.Name
    $outputs[$targetPath] = Get-CopilotAgentContent -CodexAgent $codexAgent -Content $content -Instructions $markdownBody.TrimEnd()
}

foreach ($path in $outputs.Keys) {
    if ((Test-Path -LiteralPath $path -PathType Leaf) -and
        [IO.File]::ReadAllText($path).Replace("`r`n", "`n") -ceq $outputs[$path]) {
        continue
    }
    if ($Check) {
        $errors.Add("Missing or stale instructions: $([IO.Path]::GetRelativePath($repositoryRoot, $path))")
    }
    elseif ($PSCmdlet.ShouldProcess($path, 'Synchronize instructions')) {
        [void] [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($path))
        [IO.File]::WriteAllText($path, $outputs[$path])
        Write-Host "Synchronized: $path"
    }
}

if (Test-Path -LiteralPath $copilotAgentRoot -PathType Container) {
    foreach ($copilotAgent in Get-ChildItem -LiteralPath $copilotAgentRoot -File -Filter '*.agent.md') {
        if ($expectedFiles.Contains($copilotAgent.Name)) {
            continue
        }

        if ($Check) {
            $errors.Add("Copilot agent has no canonical Codex definition: .github/agents/$($copilotAgent.Name)")
        }
        elseif ($PSCmdlet.ShouldProcess($copilotAgent.FullName, 'Remove stale generated Copilot agent')) {
            Remove-Item -LiteralPath $copilotAgent.FullName -Force
            Write-Host "Removed stale clone: .github/agents/$($copilotAgent.Name)"
        }
    }
}

if ($errors.Count -gt 0) {
    throw "Run ./scripts/maintenance/sync-copilot-agents.ps1 to regenerate instructions. Agent synchronization validation failed:`n- $($errors -join "`n- ")"
}

if ($Check) {
    Write-Host "Validated $($codexAgents.Count) synchronized Codex and Copilot agents."
}
