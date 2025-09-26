import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 项目根目录
const projectRoot = path.resolve(__dirname, '..');

// 部署信息目录
const deploymentsDir = path.join(projectRoot, 'deployments');

// ABI输出目录
const abiDir = path.join(projectRoot, 'abi');

// 确保ABI目录存在
if (!fs.existsSync(abiDir)) {
  fs.mkdirSync(abiDir, { recursive: true });
}

function generateABI() {
  const addresses = {};
  let abi = null;

  // 检查deployments目录是否存在
  if (!fs.existsSync(deploymentsDir)) {
    console.log('Deployments directory not found, creating placeholder ABI files...');
    
    // 创建占位符ABI
    const placeholderABI = {
      abi: []
    };
    
    const placeholderAddresses = {
      "31337": {
        address: "0x0000000000000000000000000000000000000000",
        chainId: 31337,
        chainName: "localhost"
      },
      "11155111": {
        address: "0x0000000000000000000000000000000000000000",
        chainId: 11155111,
        chainName: "sepolia"
      }
    };

    // 写入占位符文件
    fs.writeFileSync(
      path.join(abiDir, 'BlindBoxABI.ts'),
      `export const BlindBoxABI = ${JSON.stringify(placeholderABI, null, 2)};`
    );

    fs.writeFileSync(
      path.join(abiDir, 'BlindBoxAddresses.ts'),
      `export const BlindBoxAddresses = ${JSON.stringify(placeholderAddresses, null, 2)};`
    );

    console.log('Placeholder ABI files created successfully!');
    return;
  }

  // 遍历网络目录
  const networks = fs.readdirSync(deploymentsDir).filter(item => {
    return fs.statSync(path.join(deploymentsDir, item)).isDirectory();
  });

  for (const network of networks) {
    const networkDir = path.join(deploymentsDir, network);
    const blindBoxFile = path.join(networkDir, 'BlindBox.json');

    if (fs.existsSync(blindBoxFile)) {
      try {
        const deployment = JSON.parse(fs.readFileSync(blindBoxFile, 'utf8'));
        
        // 提取ABI（只需要一次）
        if (!abi && deployment.abi) {
          abi = deployment.abi;
        }

        // 提取地址信息
        if (deployment.address && deployment.receipt) {
          const chainId = deployment.receipt.chainId || getChainIdFromNetwork(network);
          addresses[chainId] = {
            address: deployment.address,
            chainId: chainId,
            chainName: network
          };
        }
      } catch (error) {
        console.error(`Error processing ${blindBoxFile}:`, error.message);
      }
    }
  }

  // 确保输出中至少包含本地(31337)与测试网(11155111)
  const requiredChains = [
    { chainId: 31337, chainName: 'localhost' },
    { chainId: 11155111, chainName: 'sepolia' }
  ];
  for (const { chainId, chainName } of requiredChains) {
    if (!addresses[chainId]) {
      addresses[chainId] = {
        address: '0x0000000000000000000000000000000000000000',
        chainId,
        chainName
      };
    }
  }

  // 如果没有找到ABI，使用占位符
  if (!abi) {
    abi = [];
  }

  // 生成ABI文件
  const abiContent = `export const BlindBoxABI = ${JSON.stringify({ abi }, null, 2)};`;
  fs.writeFileSync(path.join(abiDir, 'BlindBoxABI.ts'), abiContent);

  // 生成地址文件
  const addressContent = `export const BlindBoxAddresses = ${JSON.stringify(addresses, null, 2)};`;
  fs.writeFileSync(path.join(abiDir, 'BlindBoxAddresses.ts'), addressContent);

  console.log('ABI files generated successfully!');
  console.log(`- BlindBoxABI.ts: ${abi.length} functions`);
  console.log(`- BlindBoxAddresses.ts: ${Object.keys(addresses).length} networks`);
}

function getChainIdFromNetwork(network) {
  const chainIds = {
    'localhost': 31337,
    'hardhat': 31337,
    'sepolia': 11155111,
    'mainnet': 1,
    'goerli': 5,
    'polygon': 137,
    'mumbai': 80001
  };
  
  return chainIds[network] || 31337;
}

// 执行生成
generateABI();
