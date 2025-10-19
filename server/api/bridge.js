// Bridge API endpoints
const express = require('express');
const router = express.Router();
const WALLET_CONFIG = require('../config/wallet');

// Get bridge information
router.get('/info', (req, res) => {
  res.json({
    solWalletAddress: WALLET_CONFIG.SOL_WALLET_ADDRESS,
    minSolAmount: WALLET_CONFIG.BRIDGE.MIN_SOL_AMOUNT,
    bridgeFee: WALLET_CONFIG.BRIDGE.BRIDGE_FEE,
    conversionRate: WALLET_CONFIG.BRIDGE.SOL_TO_XAUT_RATE
  });
});

// Create bridge transaction
router.post('/create', async (req, res) => {
  try {
    const { solAmount, ethereumAddress } = req.body;
    
    // Validate inputs
    if (!solAmount || !ethereumAddress) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (solAmount < WALLET_CONFIG.BRIDGE.MIN_SOL_AMOUNT) {
      return res.status(400).json({ 
        error: `Minimum SOL amount is ${WALLET_CONFIG.BRIDGE.MIN_SOL_AMOUNT}` 
      });
    }
    
    // Calculate XAUT amount after fees
    const bridgeFee = solAmount * (WALLET_CONFIG.BRIDGE.BRIDGE_FEE / 100);
    const netSolAmount = solAmount - bridgeFee;
    const xautAmount = netSolAmount * WALLET_CONFIG.BRIDGE.SOL_TO_XAUT_RATE;
    
    // Generate unique transaction ID
    const transactionId = `bridge_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Store transaction in database (implement your database logic here)
    const transaction = {
      id: transactionId,
      solAmount,
      ethereumAddress,
      xautAmount,
      status: 'pending',
      createdAt: new Date(),
      solWalletAddress: WALLET_CONFIG.SOL_WALLET_ADDRESS
    };
    
    res.json({
      success: true,
      transactionId,
      solWalletAddress: WALLET_CONFIG.SOL_WALLET_ADDRESS,
      xautAmount: xautAmount.toFixed(6),
      bridgeFee: bridgeFee.toFixed(6),
      status: 'pending'
    });
    
  } catch (error) {
    console.error('Bridge creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Check transaction status
router.get('/status/:transactionId', async (req, res) => {
  try {
    const { transactionId } = req.params;
    
    // Check if SOL has been received (implement your blockchain monitoring here)
    // This would typically check the Solana blockchain for incoming transactions
    
    // For now, return mock status
    res.json({
      transactionId,
      status: 'pending', // pending, confirmed, bridged, failed
      solReceived: false,
      xautSent: false
    });
    
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
