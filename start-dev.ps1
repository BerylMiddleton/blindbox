# BlindBox Development Startup Script

Write-Host "🎁 BlindBox FHEVM DApp - Development Setup" -ForegroundColor Magenta
Write-Host "=========================================" -ForegroundColor Magenta

# Check Node.js version
Write-Host "🔍 Checking Node.js version..." -ForegroundColor Yellow
$nodeVersion = node --version
if ($nodeVersion -match "v(\d+)\.") {
    $majorVersion = [int]$matches[1]
    if ($majorVersion -lt 20) {
        Write-Host "❌ Node.js version $nodeVersion is too old. Please install Node.js 20 or higher." -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Node.js version $nodeVersion is compatible" -ForegroundColor Green
}

# Install dependencies if needed
if (!(Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green
}

# Check if Hardhat node is running
Write-Host "🔍 Checking if Hardhat node is running..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8545" -Method Post -Body '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' -ContentType "application/json" -ErrorAction Stop -TimeoutSec 3
    Write-Host "✅ Hardhat node is already running" -ForegroundColor Green
    $nodeRunning = $true
}
catch {
    Write-Host "⚠️  Hardhat node is not running" -ForegroundColor Yellow
    $nodeRunning = $false
}

if (!$nodeRunning) {
    Write-Host "🚀 Starting Hardhat node..." -ForegroundColor Yellow
    Write-Host "   This will start a local blockchain on localhost:8545" -ForegroundColor Cyan
    Write-Host "   Keep this terminal open while developing" -ForegroundColor Cyan
    
    # Start Hardhat node in background
    Start-Process -FilePath "npx" -ArgumentList "hardhat", "node" -WindowStyle Normal
    
    # Wait for node to start
    Write-Host "⏳ Waiting for Hardhat node to start..." -ForegroundColor Yellow
    $attempts = 0
    do {
        Start-Sleep -Seconds 2
        $attempts++
        try {
            $response = Invoke-RestMethod -Uri "http://localhost:8545" -Method Post -Body '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' -ContentType "application/json" -ErrorAction Stop -TimeoutSec 3
            $nodeRunning = $true
            Write-Host "✅ Hardhat node is now running" -ForegroundColor Green
        }
        catch {
            if ($attempts -gt 15) {
                Write-Host "❌ Hardhat node failed to start after 30 seconds" -ForegroundColor Red
                Write-Host "   Please start it manually: npx hardhat node" -ForegroundColor Yellow
                exit 1
            }
        }
    } while (!$nodeRunning)
}

# Deploy contracts
Write-Host "📝 Deploying BlindBox contract..." -ForegroundColor Yellow
& npx hardhat deploy --network localhost

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ BlindBox contract deployed successfully!" -ForegroundColor Green
    
    # Generate ABI files
    Write-Host "🔧 Generating ABI files..." -ForegroundColor Yellow
    & node scripts/genabi.mjs
    
    Write-Host "🎉 Setup complete!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📋 Next steps:" -ForegroundColor Cyan
    Write-Host "   1. Keep the Hardhat node running" -ForegroundColor White
    Write-Host "   2. Open a new terminal and run: npm run dev" -ForegroundColor White
    Write-Host "   3. Open http://localhost:3000 in your browser" -ForegroundColor White
    Write-Host "   4. Connect your MetaMask to localhost:8545 (Chain ID: 31337)" -ForegroundColor White
    Write-Host ""
    Write-Host "💡 Tips:" -ForegroundColor Cyan
    Write-Host "   - Import Hardhat accounts to MetaMask for testing" -ForegroundColor White
    Write-Host "   - Each account starts with 10,000 ETH for testing" -ForegroundColor White
    Write-Host "   - Use 'npm run dev:mock' for mock mode development" -ForegroundColor White
    Write-Host ""
    Write-Host "🎁 Happy BlindBox development!" -ForegroundColor Magenta
}
else {
    Write-Host "❌ Contract deployment failed!" -ForegroundColor Red
    Write-Host "   Please check the error messages above" -ForegroundColor Yellow
    exit 1
}
