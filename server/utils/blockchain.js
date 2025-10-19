// Blockchain monitoring utilities
const { Connection, PublicKey } = require('@solana/web3.js');

class BlockchainMonitor {
  constructor() {
    // Connect to Solana mainnet (replace with your RPC endpoint)
    this.connection = new Connection('https://api.mainnet-beta.solana.com');
    this.walletAddress = process.env.SOL_WALLET_ADDRESS || '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';
  }
  
  // Monitor for incoming SOL transactions
  async monitorIncomingTransactions() {
    try {
      const publicKey = new PublicKey(this.walletAddress);
      
      // Get recent transactions
      const signatures = await this.connection.getSignaturesForAddress(publicKey, {
        limit: 10
      });
      
      return signatures.map(sig => ({
        signature: sig.signature,
        slot: sig.slot,
        blockTime: sig.blockTime,
        confirmationStatus: sig.confirmationStatus
      }));
      
    } catch (error) {
      console.error('Error monitoring transactions:', error);
      return [];
    }
  }
  
  // Check if a specific transaction is confirmed
  async isTransactionConfirmed(signature) {
    try {
      const status = await this.connection.getSignatureStatus(signature);
      return status?.value?.confirmationStatus === 'finalized';
    } catch (error) {
      console.error('Error checking transaction status:', error);
      return false;
    }
  }
  
  // Get transaction details
  async getTransactionDetails(signature) {
    try {
      const transaction = await this.connection.getTransaction(signature);
      return transaction;
    } catch (error) {
      console.error('Error getting transaction details:', error);
      return null;
    }
  }
}

module.exports = BlockchainMonitor;
