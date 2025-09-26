#!/bin/bash

# BlindBox Hardhat Node Deployment Script

echo "🚀 Starting BlindBox deployment process..."

# Check if Hardhat node is running
echo "📡 Checking if Hardhat node is running..."
if ! curl -s -X POST -H "Content-Type: application/json" --data '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' http://localhost:8545 > /dev/null; then
    echo "❌ Hardhat node is not running!"
    echo "Please start it first with: npx hardhat node"
    exit 1
fi

echo "✅ Hardhat node is running"

# Deploy contracts
echo "📝 Deploying BlindBox contract..."
npx hardhat deploy --network localhost

# Check deployment status
if [ $? -eq 0 ]; then
    echo "✅ BlindBox contract deployed successfully!"
    
    # Generate ABI files
    echo "🔧 Generating ABI files..."
    node scripts/genabi.mjs
    
    echo "🎉 Deployment complete! You can now:"
    echo "   - Start the frontend: npm run dev"
    echo "   - View contract on localhost:8545"
    echo "   - Interact with BlindBox DApp"
else
    echo "❌ Deployment failed!"
    exit 1
fi
