"use client";

import { useState } from "react";
import { Search, Wallet, Coins, TrendingUp } from "lucide-react";

interface TokenBalance {
  mint: string;
  amount: number;
  decimals: number;
  symbol: string;
  price: number;
  value: number;
}

export default function WalletChecker() {
  const [walletAddress, setWalletAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [tokenBalances, setTokenBalances] = useState<TokenBalance[]>([]);
  const [totalValue, setTotalValue] = useState(0);
  const [estimatedXautRewards, setEstimatedXautRewards] = useState(0);
  const [xautPrice, setXautPrice] = useState(0);

  const fetchTokenBalances = async () => {
    if (!walletAddress.trim()) {
      alert("Please enter a wallet address");
      return;
    }

    setIsLoading(true);
    try {
      // Fetch XAUT price first
      const xautResponse = await fetch('https://price.jup.ag/v4/price?ids=XAUT');
      const xautData = await xautResponse.json();
      const xautPriceValue = xautData.data.XAUT?.price || 2000;
      setXautPrice(xautPriceValue);

      // Simulate fetching token balances (in a real app, you'd use Solana RPC)
      // For demo purposes, we'll simulate some token balances
      const mockBalances: TokenBalance[] = [
        {
          mint: "So11111111111111111111111111111111111111112",
          amount: 5.2,
          decimals: 9,
          symbol: "SOL",
          price: 100,
          value: 520
        },
        {
          mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
          amount: 1000,
          decimals: 6,
          symbol: "USDC",
          price: 1,
          value: 1000
        },
        {
          mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
          amount: 50000,
          decimals: 5,
          symbol: "BONK",
          price: 0.00002,
          value: 1
        }
      ];

      setTokenBalances(mockBalances);
      
      const total = mockBalances.reduce((sum, token) => sum + token.value, 0);
      setTotalValue(total);
      
      // Calculate XAUT rewards (0.1% of total portfolio value)
      const rewards = total * 0.001;
      setEstimatedXautRewards(rewards);
      
    } catch (error) {
      console.error('Failed to fetch wallet data:', error);
      alert('Failed to fetch wallet data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full bg-black border border-yellow-500/20 rounded-lg p-6">
      <div className="flex items-center mb-6">
        <Wallet className="w-6 h-6 text-yellow-400 mr-3" />
        <h3 
          className="text-xl font-bold text-yellow-400"
          style={{ fontFamily: '"Matrix", monospace' }}
        >
          WALLET ANALYZER
        </h3>
      </div>

      <div className="space-y-4">
        <div>
          <label 
            className="block text-sm mb-2 text-gray-400"
            style={{ fontFamily: '"Matrix", monospace' }}
          >
            SOLANA WALLET ADDRESS
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              placeholder="Enter Solana wallet address..."
              className="flex-1 p-3 bg-black border border-yellow-500/30 rounded-lg text-white focus:border-yellow-500 focus:outline-none"
              style={{ 
                fontFamily: 'monospace',
                fontSize: '14px'
              }}
            />
            <button
              onClick={fetchTokenBalances}
              disabled={isLoading}
              className="px-4 py-3 bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-600 disabled:cursor-not-allowed text-black font-bold rounded-lg transition-colors flex items-center"
              style={{ fontFamily: '"Matrix", monospace' }}
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {tokenBalances.length > 0 && (
          <div className="space-y-4">
            {/* Portfolio Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <div className="flex items-center mb-2">
                  <Coins className="w-5 h-5 text-yellow-400 mr-2" />
                  <span 
                    className="text-sm text-gray-400"
                    style={{ fontFamily: '"Matrix", monospace' }}
                  >
                    TOTAL VALUE
                  </span>
                </div>
                <div 
                  className="text-2xl font-bold text-yellow-400"
                  style={{ fontFamily: '"Matrix", monospace' }}
                >
                  ${totalValue.toFixed(2)}
                </div>
              </div>
              
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <div className="flex items-center mb-2">
                  <TrendingUp className="w-5 h-5 text-yellow-400 mr-2" />
                  <span 
                    className="text-sm text-gray-400"
                    style={{ fontFamily: '"Matrix", monospace' }}
                  >
                    EST. XAUT REWARDS
                  </span>
                </div>
                <div 
                  className="text-2xl font-bold text-yellow-400"
                  style={{ fontFamily: '"Matrix", monospace' }}
                >
                  {estimatedXautRewards.toFixed(6)} XAUT
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  ≈ ${(estimatedXautRewards * xautPrice).toFixed(2)} USD
                </div>
              </div>
            </div>

            {/* Token Holdings */}
            <div>
              <h4 
                className="text-lg font-bold mb-3 text-yellow-400"
                style={{ fontFamily: '"Matrix", monospace' }}
              >
                TOKEN HOLDINGS
              </h4>
              <div className="space-y-2">
                {tokenBalances.map((token, index) => (
                  <div 
                    key={index}
                    className="flex justify-between items-center p-3 bg-gray-900/50 border border-yellow-500/20 rounded-lg"
                  >
                    <div>
                      <div 
                        className="font-bold text-white"
                        style={{ fontFamily: '"Matrix", monospace' }}
                      >
                        {token.symbol}
                      </div>
                      <div 
                        className="text-sm text-gray-400"
                        style={{ fontFamily: 'monospace' }}
                      >
                        {token.amount.toFixed(4)} tokens
                      </div>
                    </div>
                    <div className="text-right">
                      <div 
                        className="font-bold text-yellow-400"
                        style={{ fontFamily: '"Matrix", monospace' }}
                      >
                        ${token.value.toFixed(2)}
                      </div>
                      <div 
                        className="text-sm text-gray-400"
                        style={{ fontFamily: 'monospace' }}
                      >
                        @ ${token.price.toFixed(4)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
