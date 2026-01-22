// Factory contract address from environment variables
export const FACTORY_ADDRESS = import.meta.env.VITE_FACTORY_ADDRESS
export const ANVIL_CHAIN_ID = import.meta.env.VITE_ANVIL_CHAIN_ID
export const ANVIL_RPC_URL = import.meta.env.VITE_ANVIL_RPC_URL

// Default ToDoList contract address (legacy, kept for compatibility)
export const LEGACY_CONTRACT_ADDRESS = import.meta.env.VITE_LEGACY_CONTRACT_ADDRESS

export const NETWORK_CONFIG = {
  chainId: ANVIL_CHAIN_ID,
  chainName: 'Anvil Local',
  rpcUrls: [ANVIL_RPC_URL],
  nativeCurrency: {
    name: 'ETH',
    symbol: 'ETH',
    decimals: 18,
  },
  blockExplorerUrls: null,
}