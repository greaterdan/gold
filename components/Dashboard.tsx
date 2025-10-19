"use client";

import { useEffect, useState } from "react";
import LiveChart from "./LiveChart";
import WalletChecker from "./WalletChecker";

interface DashboardProps {
  onBack: () => void;
}

export default function Dashboard({ onBack }: DashboardProps) {
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [solAmount, setSolAmount] = useState("");
  const [ethereumAddress, setEthereumAddress] = useState("");
  const [xautPrice, setXautPrice] = useState(0);
  const [solPrice, setSolPrice] = useState(0);
  const [pricesLoading, setPricesLoading] = useState(true);
  const [estimatedXaut, setEstimatedXaut] = useState(0);
  const [transactionId, setTransactionId] = useState("");
  const [bridgeStatus, setBridgeStatus] = useState("");
  const [iggHolding, setIggHolding] = useState(1000); // Example IGG holding
  const [xautRewards, setXautRewards] = useState(0);

  // Calculate XAUT rewards based on IGG holdings
  useEffect(() => {
    const rewards = iggHolding * 0.001; // 0.1% of IGG holdings as XAUT rewards
    setXautRewards(rewards);
  }, [iggHolding]);

  const handleConnectWallet = () => {
    setShowWalletModal(true);
  };

  const handleWalletSelect = (walletType: string) => {
    // Simulate wallet connection
    setIsWalletConnected(true);
    setWalletAddress("7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU");
    setShowWalletModal(false);
    console.log(`Connected with ${walletType}`);
  };

  const handleDisconnectWallet = () => {
    setIsWalletConnected(false);
    setWalletAddress("");
  };

  // Load prices from APIs
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        setPricesLoading(true);
        
        // Fetch SOL price from Jupiter API
        const solResponse = await fetch('https://price.jup.ag/v4/price?ids=SOL');
        const solData = await solResponse.json();
        const solPriceValue = solData.data?.SOL?.price || 100;
        setSolPrice(solPriceValue);
        console.log('SOL Price:', solPriceValue);

        // Fetch XAUT price from Jupiter API using real Solana mint
        const XAUT_MINT = "AymATz4TCL9sWNEEV9Kvyz45CHVhDZ6kUgjTJPzLpU9P";
        const xautResponse = await fetch(`https://price.jup.ag/v4/price?ids=${XAUT_MINT}`);
        const xautData = await xautResponse.json();
        const xautPriceValue = xautData.data?.[XAUT_MINT]?.price || 4242.72;
        setXautPrice(xautPriceValue);
        console.log('XAUT Price:', xautPriceValue);
      } catch (error) {
        console.error('Failed to fetch prices:', error);
        // Fallback prices
        setSolPrice(100);
        setXautPrice(4242.72);
      } finally {
        setPricesLoading(false);
      }
    };
    
    // Fetch initial prices
    fetchPrices();
    
    // Update prices every 30 seconds
    const interval = setInterval(fetchPrices, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Calculate estimated XAUT when SOL amount changes
  useEffect(() => {
    if (solAmount && solPrice && xautPrice) {
      const solValue = parseFloat(solAmount) * solPrice;
      const estimatedXautAmount = solValue / xautPrice;
      setEstimatedXaut(estimatedXautAmount);
    }
  }, [solAmount, solPrice, xautPrice]);

  const handleCreateBridge = async () => {
    if (!solAmount || !ethereumAddress) {
      alert("Please fill in all fields");
      return;
    }
    
    try {
      const response = await fetch('http://localhost:3001/api/bridge/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          solAmount: parseFloat(solAmount),
          ethereumAddress
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setTransactionId(data.transactionId);
        setBridgeStatus('pending');
        alert(`Bridge created! Send ${solAmount} SOL to: ${data.solWalletAddress}`);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Bridge creation failed:', error);
      alert('Failed to create bridge transaction');
    }
  };

  return (
    <div className="h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-yellow-500/20">
        <button
          onClick={onBack}
          className="px-4 py-2 text-yellow-400 hover:text-yellow-300 transition-colors"
          style={{ fontFamily: '"Matrix", monospace' }}
        >
          ← BACK
        </button>
        
        <h1 
          className="text-2xl font-bold"
          style={{
            fontFamily: '"Matrix", monospace',
            background: 'linear-gradient(180deg, #ffd24d 0%, #ffbf1a 50%, #e6a800 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}
        >
          IGG BRIDGE
        </h1>
        
        {/* Wallet Connection Button */}
        {!isWalletConnected ? (
          <button
            onClick={handleConnectWallet}
            className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded transition-colors"
            style={{ fontFamily: '"Matrix", monospace' }}
          >
            CONNECT
          </button>
        ) : (
          <div className="flex items-center space-x-3">
            <span 
              className="text-sm text-yellow-400"
              style={{ fontFamily: '"Matrix", monospace' }}
            >
              {walletAddress.slice(0, 8)}...{walletAddress.slice(-8)}
            </span>
            <button
              onClick={handleDisconnectWallet}
              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded transition-colors"
              style={{ fontFamily: '"Matrix", monospace' }}
            >
              DISCONNECT
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
          {/* Left Side - Info Panel */}
          <div className="p-4 space-y-4 h-full overflow-y-auto">
            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/30 rounded-lg">
                <div 
                  className="text-xs text-gray-400 mb-1"
                  style={{ fontFamily: '"Matrix", monospace' }}
                >
                  TOTAL BRIDGED
                </div>
                <div 
                  className="text-lg font-bold text-yellow-400 mb-1"
                  style={{ fontFamily: '"Matrix", monospace' }}
                >
                  1,247.5 SOL
                </div>
                <div 
                  className="text-xs text-gray-400"
                  style={{ fontFamily: 'monospace' }}
                >
                  ≈ $124,750 USD
                </div>
              </div>
              
              <div className="p-3 bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/30 rounded-lg">
                <div 
                  className="text-xs text-gray-400 mb-1"
                  style={{ fontFamily: '"Matrix", monospace' }}
                >
                  XAUT DISTRIBUTED
                </div>
                <div 
                  className="text-lg font-bold text-yellow-400 mb-1"
                  style={{ fontFamily: '"Matrix", monospace' }}
                >
                  623.75 XAUT
                </div>
                <div 
                  className="text-xs text-gray-400"
                  style={{ fontFamily: 'monospace' }}
                >
                  ≈ $1,247,500 USD
                </div>
              </div>
              
              <div className="p-3 bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/30 rounded-lg">
                <div 
                  className="text-xs text-gray-400 mb-1"
                  style={{ fontFamily: '"Matrix", monospace' }}
                >
                  ACTIVE USERS
                </div>
                <div 
                  className="text-lg font-bold text-yellow-400 mb-1"
                  style={{ fontFamily: '"Matrix", monospace' }}
                >
                  2,847
                </div>
                <div 
                  className="text-xs text-gray-400"
                  style={{ fontFamily: 'monospace' }}
                >
                  +127 this week
                </div>
              </div>
            </div>

                  {/* Price Display */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border border-yellow-500/20 rounded-lg">
                      <div
                        className="text-sm text-gray-400 mb-1"
                        style={{ fontFamily: '"Matrix", monospace' }}
                      >
                        SOL PRICE
                      </div>
                      <div
                        className="text-2xl font-bold text-yellow-400"
                        style={{ fontFamily: '"Matrix", monospace' }}
                      >
                        {pricesLoading ? (
                          <span className="text-gray-500">Loading...</span>
                        ) : (
                          `$${solPrice.toFixed(2)}`
                        )}
                      </div>
                    </div>
                    <div className="p-4 border border-yellow-500/20 rounded-lg">
                      <div
                        className="text-sm text-gray-400 mb-1"
                        style={{ fontFamily: '"Matrix", monospace' }}
                      >
                        XAUT PRICE
                      </div>
                      <div
                        className="text-2xl font-bold text-yellow-400"
                        style={{ fontFamily: '"Matrix", monospace' }}
                      >
                        {pricesLoading ? (
                          <span className="text-gray-500">Loading...</span>
                        ) : (
                          `$${xautPrice.toFixed(2)}`
                        )}
                      </div>
                    </div>
                  </div>

            {/* Live Chart */}
            <LiveChart />

            {/* Wallet Checker */}
            <WalletChecker />
          </div>

          {/* Right Side - Bridge Interface */}
          <div className="p-4 h-full overflow-y-auto">
            <div className="p-8 border border-yellow-500/20 rounded-lg">
              <h2 
                className="text-2xl font-bold mb-6 text-center"
                style={{ fontFamily: '"Matrix", monospace' }}
              >
                BRIDGE SOL → XAUT
              </h2>
              
              <div className="space-y-6">
                <div>
                  <label 
                    className="block text-sm mb-2 text-gray-400"
                    style={{ fontFamily: '"Matrix", monospace' }}
                  >
                    SOL AMOUNT
                  </label>
                  <input
                    type="number"
                    value={solAmount}
                    onChange={(e) => setSolAmount(e.target.value)}
                    placeholder="0.0"
                    className="w-full p-4 bg-black border border-yellow-500/30 rounded-lg text-white text-lg focus:border-yellow-500 focus:outline-none"
                    style={{ 
                      fontFamily: 'monospace',
                      fontSize: '16px',
                      color: 'white'
                    }}
                  />
                </div>
                
                <div>
                  <label 
                    className="block text-sm mb-2 text-gray-400"
                    style={{ fontFamily: '"Matrix", monospace' }}
                  >
                    ETHEREUM ADDRESS
                  </label>
                  <input
                    type="text"
                    value={ethereumAddress}
                    onChange={(e) => setEthereumAddress(e.target.value)}
                    placeholder="0x..."
                    className="w-full p-4 bg-black border border-yellow-500/30 rounded-lg text-white text-lg focus:border-yellow-500 focus:outline-none"
                    style={{ 
                      fontFamily: 'monospace',
                      fontSize: '16px',
                      color: 'white'
                    }}
                  />
                </div>
                
                {solAmount && estimatedXaut > 0 && (
                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <div 
                      className="text-center"
                      style={{ fontFamily: '"Matrix", monospace' }}
                    >
                      <div className="text-sm text-gray-400 mb-1">YOU WILL RECEIVE</div>
                      <div className="text-3xl font-bold text-yellow-400">
                        {estimatedXaut.toFixed(6)} XAUT
                      </div>
                      <div className="text-sm text-gray-400 mt-1">
                        ≈ ${(estimatedXaut * xautPrice).toFixed(2)} USD
                      </div>
                    </div>
                  </div>
                )}
                
                <button
                  onClick={handleCreateBridge}
                  disabled={!solAmount || !ethereumAddress}
                  className="w-full py-4 bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-600 disabled:cursor-not-allowed text-black font-bold rounded-lg transition-colors"
                  style={{ fontFamily: '"Matrix", monospace' }}
                >
                  CREATE BRIDGE
                </button>
              </div>
            </div>

            {/* Transaction Status */}
            {transactionId && (
              <div className="mt-8">
                <div className="p-6 border border-yellow-500/20 rounded-lg">
                  <h3 
                    className="text-lg font-bold mb-4"
                    style={{ fontFamily: '"Matrix", monospace' }}
                  >
                    BRIDGE STATUS
                  </h3>
                  <div 
                    className="space-y-2 text-sm"
                    style={{ fontFamily: '"Matrix", monospace' }}
                  >
                    <div>Transaction ID: {transactionId}</div>
                    <div>Status: <span className="text-yellow-400">{bridgeStatus.toUpperCase()}</span></div>
                    <div className="text-gray-400 text-xs mt-4">
                      Send your SOL to complete the bridge. XAUT will be automatically sent to your Ethereum address.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Wallet Selection Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div 
            className="bg-black p-8 rounded-lg border max-w-md w-full mx-4"
            style={{
              borderColor: '#ffd24d',
              borderWidth: '2px'
            }}
          >
            <h2 
              className="text-2xl font-bold mb-6 text-center"
              style={{
                fontFamily: '"Matrix", monospace',
                background: 'linear-gradient(180deg, #ffd24d 0%, #ffbf1a 10%, #e6a800 30%, #cc9900 50%, #b38600 70%, #996600 90%, #7d5200 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: '0 0 8px #ffd24d, 0 0 15px #ffd24d'
              }}
            >
              SELECT WALLET
            </h2>
            
            <div className="space-y-4">
              <button
                onClick={() => handleWalletSelect('Phantom')}
                className="w-full p-4 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 
                           text-white font-bold rounded-lg transition-all duration-300 transform hover:scale-105"
                style={{ fontFamily: '"Matrix", monospace' }}
              >
                PHANTOM
              </button>
              
              <button
                onClick={() => handleWalletSelect('Solflare')}
                className="w-full p-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 
                           text-white font-bold rounded-lg transition-all duration-300 transform hover:scale-105"
                style={{ fontFamily: '"Matrix", monospace' }}
              >
                SOLFLARE
              </button>
              
              <button
                onClick={() => handleWalletSelect('Backpack')}
                className="w-full p-4 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 
                           text-white font-bold rounded-lg transition-all duration-300 transform hover:scale-105"
                style={{ fontFamily: '"Matrix", monospace' }}
              >
                BACKPACK
              </button>
              
              <button
                onClick={() => handleWalletSelect('MetaMask')}
                className="w-full p-4 bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 
                           text-white font-bold rounded-lg transition-all duration-300 transform hover:scale-105"
                style={{ fontFamily: '"Matrix", monospace' }}
              >
                METAMASK
              </button>
            </div>
            
            <button
              onClick={() => setShowWalletModal(false)}
              className="w-full mt-6 p-3 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-lg transition-all duration-300"
              style={{ fontFamily: '"Matrix", monospace' }}
            >
              CANCEL
            </button>
          </div>
        </div>
      )}
    </div>
  );
}