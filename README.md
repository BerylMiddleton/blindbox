## BlindBox DApp (FHEVM)

An end-to-end example DApp of an on-chain Blind Box using Zama FHEVM. Users can purchase a Blind Box NFT, open it to draw an encrypted random outcome, and optionally claim an ETH reward. This project includes smart contracts (Hardhat), deployment scripts, and a Next.js frontend.

### Tech stack
- Solidity + Hardhat (+ hardhat-deploy, TypeChain)
- Zama FHEVM (`@fhevm/solidity`, `@fhevm/hardhat-plugin`)
- Next.js 15 + React 19 + TailwindCSS

---

## Prerequisites
- Node.js >= 20, npm >= 7
- Git, a modern browser
- MetaMask or a compatible wallet extension
- Windows PowerShell (for the provided `start-dev.ps1`) or a POSIX shell (for `scripts/deploy-hardhat-node.sh`)

Optional for testnet:
- Infura account (for Sepolia RPC)
- An Etherscan API key (if you plan to verify contracts)

---

## Quick start (Windows, one command)

1) Open PowerShell in the repository root and run:

```powershell
./start-dev.ps1
```

What this does:
- Checks Node.js version >= 20
- Starts a local Hardhat node on http://localhost:8545 if not running
- Deploys `BlindBox` to the local network
- Generates ABI files for the frontend
- Prints next steps to run the frontend

2) In a new terminal, start the frontend:

```bash
npm run dev
```

3) Open `http://localhost:3000`.

4) Connect MetaMask to the local network:
- Network name: Localhost 8545
- RPC URL: http://localhost:8545
- Chain ID: 31337
- Currency symbol: ETH

Tip: Import one of the Hardhat accounts from the local node for testing (each has 10,000 ETH). You can view them in the Hardhat node console when it starts.

---

## Manual setup (alternative to start-dev.ps1)

1) Install dependencies
```bash
npm install
```

2) Start a local Hardhat node
```bash
npx hardhat node
```

3) In a new terminal, deploy contracts to localhost
```bash
npx hardhat deploy --network localhost
```

4) Generate ABI files for the frontend
```bash
node scripts/genabi.mjs
```

5) Run the frontend
```bash
npm run dev
```

6) Configure MetaMask (same as Quick start) and open `http://localhost:3000`.

---

## How it works
- Contract: `contracts/BlindBox.sol` (ERC721 + FHEVM primitives). Users can:
  - purchase a Blind Box NFT (paying `boxPrice`),
  - open the box to get a reward tier (Common / Rare / Epic / Legendary),
  - claim the ETH reward if available.
- Deployment: `deploy/deploy.ts` using `hardhat-deploy`.
- Frontend: Next.js app in `app/` consuming the generated ABI from `scripts/genabi.mjs`.

Note: Some parts use pseudo-randomness for demonstration. For production, design a verifiable randomness pattern that suits your threat model and FHE constraints.

---

## Scripts reference

From `package.json`:
- `npm run dev`: Clean `.next`, generate ABI, run Next.js dev (Turbopack)
- `npm run dev:mock`: Same as dev; can be used alongside FHEVM mock modes
- `npm run build`: Build the Next.js app
- `npm start`: Start the Next.js production server
- `npm run compile`: Compile contracts
- `npm run test`: Run Hardhat tests (local)
- `npm run test:sepolia`: Run tests on Sepolia (requires RPC + funded accounts)
- `npm run genabi`: Generate ABI into the frontend
- `npm run clean`: Remove build/temp artifacts

Utility scripts in `scripts/`:
- `is-hardhat-node-running.mjs`: Detect if a local node is up
- `deploy-hardhat-node.ps1|.sh`: Helpers for local node setup (if you prefer manual flows)

---

## Networks
Defined in `hardhat.config.ts`:

- `hardhat` (default): chainId 31337, accounts from a mnemonic
- `anvil` (localhost): http://localhost:8545, chainId 31337
- `sepolia`: RPC via Infura

---

## Environment variables and secrets

This template uses Hardhat "vars" for secrets. To see required keys:

```bash
npx hardhat vars setup
```

Set values (examples):

```bash
# Windows PowerShell
npx hardhat vars set MNEMONIC "test test test test test test test test test test test junk"
npx hardhat vars set INFURA_API_KEY "<your_infura_project_id>"
npx hardhat vars set ETHERSCAN_API_KEY "<your_etherscan_key>"
```

For Sepolia deployments you must set at least `MNEMONIC` and `INFURA_API_KEY` and fund the deployer account.

---

## Run on Sepolia (optional)

1) Set Hardhat vars (see above)

2) Deploy:
```bash
npx hardhat deploy --network sepolia
```

3) (Optional) Verify on Etherscan:
```bash
npx hardhat verify --network sepolia <DEPLOYED_ADDRESS>
```

4) Update frontend to point at Sepolia RPC (if your UI includes a custom provider) and connect MetaMask to Sepolia.

---

## Testing
```bash
npm run test
```

Coverage (requires solidity-coverage):
```bash
npm run coverage
```

---

## Build and run in production
```bash
npm run build
npm start
```

By default, this serves the app at `http://localhost:3000`.

---

## Troubleshooting
- If the frontend cannot find contracts, ensure you ran `node scripts/genabi.mjs` after deploying.
- If MetaMask fails to connect, check the network settings (URL `http://localhost:8545`, Chain ID `31337`).
- If `start-dev.ps1` says the node is not up, try starting it manually with `npx hardhat node` and re-run the deploy.
- Use `npm run clean` to reset caches (`.next`, artifacts, types, etc.) and try again.

---

## License
BSD-3-Clause-Clear


