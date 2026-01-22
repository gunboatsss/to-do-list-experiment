# Environment Configuration

This project uses environment variables to configure contract addresses and network settings.

## Environment Variables

The frontend reads from the `.env` file in the `frontend/` directory:

```env
# Factory contract address
VITE_FACTORY_ADDRESS=0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9

# Anvil network configuration  
VITE_ANVIL_CHAIN_ID=0x7a69
VITE_ANVIL_RPC_URL=http://localhost:8545

# Legacy contract address (kept for compatibility)
VITE_LEGACY_CONTRACT_ADDRESS=0x5fbdb2315678afecb367f032d93f642f64180aa3
```

## Deployment Script

Use the provided deployment script to automatically deploy the factory and update the environment:

```bash
./deploy-factory.sh
```

This script will:
1. Deploy the ToDoListFactory contract to Anvil
2. Extract the deployed contract address
3. Update the `.env` file with the new address
4. Restart the frontend (if running)

## Manual Configuration

If you need to manually configure the environment:

1. Edit `frontend/.env`
2. Add/update the `VITE_FACTORY_ADDRESS` variable
3. Restart the frontend development server

## Important Notes

- Frontend environment variables must start with `VITE_` to be accessible in Vite
- The factory address is the most critical variable - without it, users cannot create ToDoLists
- Chain ID and RPC URL are used for MetaMask network switching
- Legacy address is kept for backward compatibility

## Multiple Environments

For different environments (development, staging, production), create separate `.env` files:

- `.env.development` (default)
- `.env.staging`
- `.env.production`

Vite will automatically load the appropriate file based on the mode.