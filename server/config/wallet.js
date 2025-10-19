// Server-side wallet configuration
const WALLET_CONFIG = {
  // Standard SOL wallet address for receiving payments
  SOL_WALLET_ADDRESS: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU", // Replace with actual wallet
  
  // Bridge configuration
  BRIDGE: {
    // Minimum SOL amount for bridging
    MIN_SOL_AMOUNT: 0.01,
    
    // Bridge fee (percentage)
    BRIDGE_FEE: 0.5, // 0.5%
    
    // XAUT conversion rate (example: 1 SOL = 0.001 XAUT)
    SOL_TO_XAUT_RATE: 0.001,
  },
  
  // Ethereum network configuration
  ETHEREUM: {
    // XAUT token contract address on Ethereum
    XAUT_CONTRACT: "0x68749665FF8D2d112Fa859AA293F07A622782F58", // XAUT token address
    
    // Network: mainnet, goerli, etc.
    NETWORK: "mainnet"
  }
};

module.exports = WALLET_CONFIG;
