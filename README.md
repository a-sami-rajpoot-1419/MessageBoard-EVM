# BlockBoard (EVM MessageBoard DApp)

BlockBoard is a minimal, production-style Ethereum Virtual Machine (EVM) DApp that lets anyone post a short message on-chain.
There is no traditional backend server: the blockchain is the state backend.

## What the app does
- Connect a wallet (MetaMask)
- Read on-chain state:
	- `lastMessage` (latest posted message)
	- `messageCount` (total messages posted)
- Write on-chain state:
	- `postMessage(message)` (max 140 chars)
- Show transaction status (submitted → confirmed)

## Architecture (no backend)
Browser (React)
→ MetaMask
→ Ethereum network (local Hardhat for dev, Sepolia optional)
→ Solidity smart contract

## Tech stack
- Smart contracts: Solidity `0.8.24`
- Contract tooling: Hardhat (this repo uses Hardhat v3)
- Frontend: React + Vite
- Wallet + chain access: MetaMask
- EVM interaction: ethers.js

## How it works (end-to-end)
1) The user connects MetaMask in the UI.
2) The UI creates an ethers `Web3Provider` from `window.ethereum`.
3) The UI reads `lastMessage()` and `messageCount()` from the contract (free reads, no gas).
4) When posting:
	 - The UI validates length (≤ 140).
	 - The UI sends a transaction to `postMessage(message)` using a signer.
	 - The UI shows the tx hash and waits for confirmation.
	 - After confirmation, the UI refreshes reads and updates the displayed state.

## Quick start (local, free)
Follow [SETUP_LOCAL.md](SETUP_LOCAL.md).

The short version:
1) Start a local chain: `cd contracts` → `npm.cmd run node`
2) Deploy locally: `cd contracts` → `npm.cmd run deploy:local`
3) Run the UI: `cd frontend` → `npm.cmd run dev`
4) Add the localhost network to MetaMask (`http://127.0.0.1:8545`, chainId `31337`), import a local Hardhat account, then post messages.

## Contracts
- Contract: `BlockBoard`
- State:
	- `string public lastMessage`
	- `uint256 public messageCount`
- Write:
	- `postMessage(string message)` enforces `message.length <= 140`
- Events:
	- `MessagePosted(address sender, string message, uint256 count)`

## Tests
Contract tests live in `contracts/test/`.
Run them with:
- `cd contracts`
- `npm.cmd test`

## Frontend
The frontend reads a contract config file at `frontend/src/contracts/BlockBoard.json`.

For local development, `npm.cmd run deploy:local` writes that file automatically with:
- Deployed contract address
- ABI
- Chain id

If you deploy elsewhere (e.g., Sepolia), update that file (or extend the app to load it from env) so the UI points at the right contract.

## Envs and secrets
- Templates: [ENV_PLACEHOLDERS.md](ENV_PLACEHOLDERS.md)
- Real secrets stay local: `.env` files are gitignored.

## Project layout
- `contracts/` — Hardhat project (Solidity, tests, deploy scripts)
- `frontend/` — Vite+React UI (ethers.js + MetaMask)
- `SETUP_LOCAL.md` — local-only setup guide
- `PROGRESS_CHECKLIST.md` — requirements coverage / progress tracking

## Progress
See [PROGRESS_CHECKLIST.md](PROGRESS_CHECKLIST.md).
