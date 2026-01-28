# BlockBoard progress checklist

## System requirements coverage
- [x] No backend server (blockchain as state)
- [x] Contract stores `lastMessage` + `messageCount`
- [x] `postMessage` enforces max length 140
- [x] Emits `MessagePosted(sender, message, count)`
- [x] Hardhat-based compile/test pipeline
- [x] Local-only workflow available (free)
- [x] Frontend: wallet connect + read state + write tx + status UI

## What’s implemented in this repo
### Contracts
- [x] Solidity contract: `contracts/contracts/BlockBoard.sol`
- [x] Tests: `contracts/test/BlockBoard.test.js`
- [x] Local deploy script exports ABI+address to frontend

### Frontend
- [x] Vite+React app scaffold
- [x] Connect wallet
- [x] Read `lastMessage` and `messageCount`
- [x] Submit `postMessage` and show tx status
- [x] Client-side 140 char limit

## Remaining (optional / next)
- [ ] Sepolia deployment runbook (you provide RPC + funded deployer wallet)
- [ ] Frontend automated tests (manual testing is easiest for MetaMask flows)
- [ ] Better chain switching UX (prompt MetaMask to switch/add network)
