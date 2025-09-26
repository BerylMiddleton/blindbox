import "@fhevm/hardhat-plugin";
import "@nomicfoundation/hardhat-chai-matchers";
import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-verify";
import "@typechain/hardhat";
import "hardhat-deploy";
import "hardhat-gas-reporter";
import type { HardhatUserConfig } from "hardhat/config";
import { vars } from "hardhat/config";
import "solidity-coverage";

import "./tasks/accounts";
import "./tasks/BlindBox";

// Run 'npx hardhat vars setup' to see the list of variables that need to be set

// Prefer environment variables, fallback to Hardhat vars for compatibility
const ENV_MNEMONIC = process.env.MNEMONIC?.trim();
const ENV_SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL?.trim();
const ENV_INFURA_API_KEY = process.env.INFURA_API_KEY?.trim();
const ENV_ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY?.trim();

const MNEMONIC: string = ENV_MNEMONIC && ENV_MNEMONIC.length > 0
  ? ENV_MNEMONIC
  : vars.get("MNEMONIC", "test test test test test test test test test test test junk");

// Support either direct RPC via SEPOLIA_RPC_URL or Infura when provided; otherwise fallback to public RPC
const INFURA_API_KEY: string = ENV_INFURA_API_KEY ?? vars.get("INFURA_API_KEY", "");
const DEFAULT_PUBLIC_SEPOLIA = "https://rpc.sepolia.org";
const SEPOLIA_RPC_URL: string = (ENV_SEPOLIA_RPC_URL && ENV_SEPOLIA_RPC_URL.length > 0)
  ? ENV_SEPOLIA_RPC_URL
  : (INFURA_API_KEY && INFURA_API_KEY.length > 0
    ? `https://sepolia.infura.io/v3/${INFURA_API_KEY}`
    : DEFAULT_PUBLIC_SEPOLIA);

const config: HardhatUserConfig = {
  defaultNetwork: "hardhat",
  namedAccounts: {
    deployer: 0,
  },
  etherscan: {
    apiKey: {
      sepolia: ENV_ETHERSCAN_API_KEY ?? vars.get("ETHERSCAN_API_KEY", ""),
    },
  },
  gasReporter: {
    currency: "USD",
    enabled: process.env.REPORT_GAS ? true : false,
    excludeContracts: [],
  },
  networks: {
    hardhat: {
      accounts: {
        mnemonic: MNEMONIC,
      },
      chainId: 31337,
    },
    anvil: {
      accounts: {
        mnemonic: MNEMONIC,
        path: "m/44'/60'/0'/0/",
        count: 10,
      },
      chainId: 31337,
      url: "http://localhost:8545",
    },
    sepolia: {
      accounts: {
        mnemonic: MNEMONIC,
        path: "m/44'/60'/0'/0/",
        count: 10,
      },
      chainId: 11155111,
      url: SEPOLIA_RPC_URL,
    },
  },
  paths: {
    artifacts: "./artifacts",
    cache: "./cache",
    sources: "./contracts",
    tests: "./test",
  },
  solidity: {
    version: "0.8.27",
    settings: {
      metadata: {
        // Not including the metadata hash
        // https://github.com/paulrberg/hardhat-template/issues/31
        bytecodeHash: "none",
      },
      // Disable the optimizer when debugging
      // https://hardhat.org/hardhat-network/#solidity-optimizer-support
      optimizer: {
        enabled: true,
        runs: 800,
      },
      evmVersion: "cancun",
    },
  },
  typechain: {
    outDir: "types",
    target: "ethers-v6",
  },
};

export default config;
