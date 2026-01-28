# Environment placeholders (shareable)

This repo uses `.env` files for secrets and machine-specific config.

- Never commit `.env` (it is gitignored).
- Use the `.env.example` files as the template.

## contracts/.env
- `SEPOLIA_RPC_URL`: Sepolia JSON-RPC endpoint (you will provide later). Optional for local.
- `DEPLOYER_PRIVATE_KEY`: private key for deployment wallet (Sepolia). Optional for local.
- `ETHERSCAN_API_KEY`: only needed for contract verification. Optional.

## frontend/.env
- `VITE_EXPECTED_CHAIN_ID`: chain id the UI expects.
  - `31337` for local Hardhat
  - `11155111` for Sepolia (later)
