import { ethers } from 'ethers';

async function checkHardhatNode() {
  try {
    const provider = new ethers.JsonRpcProvider('http://localhost:8545');
    const network = await provider.getNetwork();
    
    if (Number(network.chainId) === 31337) {
      console.log('✅ Hardhat node is running on localhost:8545');
      process.exit(0);
    } else {
      console.log('❌ Node is running but not Hardhat (chainId: ' + network.chainId + ')');
      process.exit(1);
    }
  } catch (error) {
    console.log('❌ Hardhat node is not running on localhost:8545');
    console.log('Please start it with: npx hardhat node');
    process.exit(1);
  }
}

checkHardhatNode();
