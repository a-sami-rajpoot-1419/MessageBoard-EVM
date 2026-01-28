# BlockBoard — Local (free) setup

This is the **local-only** workflow (no paid services required).

## 1) Prereqs
- Node.js installed
- MetaMask installed in your browser

## 2) Start the local chain
In a terminal:

- `cd contracts`
- `npm.cmd run node`

Hardhat will start at `http://127.0.0.1:8545`.

## 3) Add localhost network to MetaMask
Add a network in MetaMask:
- **RPC URL:** `http://127.0.0.1:8545`
- **Chain ID:** `31337`
- **Currency symbol:** `ETH`

Then import one of the **Hardhat local** accounts (shown in the `hardhat node` output) into MetaMask.

## 4) Deploy the contract locally
Open a second terminal:

- `cd contracts`
- `npm.cmd run deploy:local`

This writes the contract ABI+address to `frontend/src/contracts/BlockBoard.json`.

## 5) Run the frontend
In another terminal:

- `cd frontend`
- `npm.cmd run dev`

Open the URL Vite prints (usually `http://localhost:5173`).

## 6) Expected behavior
- Connect wallet
- Latest message and count load from the local chain
- Posting a message sends a transaction and updates the UI after confirmation
