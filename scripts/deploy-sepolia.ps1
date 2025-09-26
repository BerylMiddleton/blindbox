# BlindBox Sepolia Deployment Script for Windows PowerShell

Write-Host "🚀 Starting Sepolia deployment process..." -ForegroundColor Green

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $projectRoot
Set-Location $projectRoot

# 1) Load config from $env: first, fallback to .env
$DEFAULT_PUBLIC_SEPOLIA = "https://rpc.sepolia.org"

$mnemonic = $env:MNEMONIC
$sepoliaRpc = $env:SEPOLIA_RPC_URL
$infuraKey = $env:INFURA_API_KEY
$etherscanKey = $env:ETHERSCAN_API_KEY

if (-not $mnemonic -or -not $sepoliaRpc) {
    if (Test-Path .env) {
        Write-Host "📄 Loading .env as fallback ..." -ForegroundColor Yellow
        $envVars = @{}
        Get-Content -Path .env | ForEach-Object {
            $line = $_.Trim()
            if ([string]::IsNullOrWhiteSpace($line)) { return }
            if ($line.StartsWith('#')) { return }
            $kv = $line -split '=', 2
            if ($kv.Count -eq 2) {
                $key = $kv[0].Trim()
                $val = $kv[1].Trim()
                if (($val.StartsWith('"') -and $val.EndsWith('"')) -or ($val.StartsWith("'") -and $val.EndsWith("'"))) {
                    $val = $val.Substring(1, $val.Length - 2)
                }
                $envVars[$key] = $val
            }
        }
        if (-not $mnemonic -and $envVars.ContainsKey('MNEMONIC')) { $mnemonic = $envVars['MNEMONIC'] }
        if (-not $sepoliaRpc -and $envVars.ContainsKey('SEPOLIA_RPC_URL')) { $sepoliaRpc = $envVars['SEPOLIA_RPC_URL'] }
        if (-not $infuraKey -and $envVars.ContainsKey('INFURA_API_KEY')) { $infuraKey = $envVars['INFURA_API_KEY'] }
        if (-not $etherscanKey -and $envVars.ContainsKey('ETHERSCAN_API_KEY')) { $etherscanKey = $envVars['ETHERSCAN_API_KEY'] }
    }
}

if (-not $mnemonic) {
    Write-Host "❌ MNEMONIC not provided. Set `$env:MNEMONIC or add to .env" -ForegroundColor Red
    exit 1
}

# If RPC still not provided, derive from INFURA or default public RPC
if (-not $sepoliaRpc) {
    if ($infuraKey) {
        $sepoliaRpc = "https://sepolia.infura.io/v3/$infuraKey"
    } else {
        $sepoliaRpc = $DEFAULT_PUBLIC_SEPOLIA
        Write-Host "ℹ️ Using public Sepolia RPC: $sepoliaRpc" -ForegroundColor Cyan
    }
}

# 2) Export to environment for child processes
$env:MNEMONIC = $mnemonic
$env:SEPOLIA_RPC_URL = $sepoliaRpc
if ($etherscanKey) { $env:ETHERSCAN_API_KEY = $etherscanKey }
if ($infuraKey) { $env:INFURA_API_KEY = $infuraKey }

Write-Host "🔑 Configured variables:" -ForegroundColor Yellow
Write-Host "   MNEMONIC: ******** (hidden)" -ForegroundColor DarkGray
Write-Host "   SEPOLIA_RPC_URL: $sepoliaRpc" -ForegroundColor DarkGray
if ($infuraKey) { Write-Host "   INFURA_API_KEY: (set)" -ForegroundColor DarkGray }
if ($etherscanKey) { Write-Host "   ETHERSCAN_API_KEY: (set)" -ForegroundColor DarkGray }

# 3) (Optional) Also set Hardhat vars for compatibility (non-blocking)
Write-Host "🧩 Setting Hardhat vars (optional) ..." -ForegroundColor Yellow
& npx hardhat vars set MNEMONIC "$mnemonic" | Out-Null
if ($infuraKey) { & npx hardhat vars set INFURA_API_KEY "$infuraKey" | Out-Null }
if ($etherscanKey) { & npx hardhat vars set ETHERSCAN_API_KEY "$etherscanKey" | Out-Null }

# 4) Compile
Write-Host "🧱 Compiling contracts ..." -ForegroundColor Yellow
& npx hardhat compile
if ($LASTEXITCODE -ne 0) { Write-Host "❌ Compile failed" -ForegroundColor Red; exit 1 }

# 5) Deploy to Sepolia
Write-Host "📝 Deploying to Sepolia ..." -ForegroundColor Yellow
& npx hardhat deploy --network sepolia
if ($LASTEXITCODE -ne 0) { Write-Host "❌ Deployment failed" -ForegroundColor Red; exit 1 }

# 6) Generate ABI for frontend
Write-Host "🔧 Generating ABI files ..." -ForegroundColor Yellow
& node scripts/genabi.mjs
if ($LASTEXITCODE -ne 0) { Write-Host "⚠️ genabi failed; check scripts/genabi.mjs" -ForegroundColor Yellow }

# 7) Show deployment info
$deploymentFile = Join-Path $projectRoot 'deployments/sepolia/BlindBox.json'
if (Test-Path $deploymentFile) {
    try {
        $json = Get-Content -Raw -Path $deploymentFile | ConvertFrom-Json
        $addr = $json.address
        if ($addr) {
            Write-Host "✅ BlindBox deployed at: $addr" -ForegroundColor Green
            Write-Host "   Deployments file: deployments/sepolia/BlindBox.json" -ForegroundColor Cyan
        }
    } catch {
        Write-Host "⚠️ Could not parse deployments/sepolia/BlindBox.json" -ForegroundColor Yellow
    }
}

Write-Host "🎉 Done. You can now run the frontend pointing to Sepolia." -ForegroundColor Green


