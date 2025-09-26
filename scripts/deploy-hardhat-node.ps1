# BlindBox Hardhat Node Deployment Script for Windows

Write-Host "🚀 Starting BlindBox deployment process..." -ForegroundColor Green

# Check if Hardhat node is running
Write-Host "📡 Checking if Hardhat node is running..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8545" -Method Post -Body '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' -ContentType "application/json" -ErrorAction Stop
    Write-Host "✅ Hardhat node is running" -ForegroundColor Green
}
catch {
    Write-Host "❌ Hardhat node is not running!" -ForegroundColor Red
    Write-Host "Please start it first with: npx hardhat node" -ForegroundColor Yellow
    exit 1
}

# Deploy contracts
Write-Host "📝 Deploying BlindBox contract..." -ForegroundColor Yellow
& npx hardhat deploy --network localhost

# Check deployment status
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ BlindBox contract deployed successfully!" -ForegroundColor Green
    
    # Generate ABI files
    Write-Host "🔧 Generating ABI files..." -ForegroundColor Yellow
    & node scripts/genabi.mjs
    
    Write-Host "🎉 Deployment complete! You can now:" -ForegroundColor Green
    Write-Host "   - Start the frontend: npm run dev" -ForegroundColor Cyan
    Write-Host "   - View contract on localhost:8545" -ForegroundColor Cyan
    Write-Host "   - Interact with BlindBox DApp" -ForegroundColor Cyan
}
else {
    Write-Host "❌ Deployment failed!" -ForegroundColor Red
    exit 1
}
