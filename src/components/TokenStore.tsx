import React, { useState, useEffect } from 'react';
import { paymentAPI, aiAPI } from './services/apiService';

interface TokenPackage {
  _id: string;
  name: string;
  description: string;
  tokens: number;
  price: {
    amount: number;
    currency: string;
  };
  features: string[];
}

interface TokenStoreProps {
  onClose: () => void;
  onTokensPurchased: () => void;
}

const TokenStore: React.FC<TokenStoreProps> = ({ onClose, onTokensPurchased }) => {
  const [packages, setPackages] = useState<TokenPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [tokenBalance, setTokenBalance] = useState({ available: 0, used: 0 });

  useEffect(() => {
    loadPackages();
    loadTokenBalance();
  }, []);

  const loadPackages = async () => {
    try {
      const response = await paymentAPI.getTokenPackages();
      setPackages(response.data.packages);
    } catch (error) {
      console.error('Error loading packages:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTokenBalance = async () => {
    try {
      const response = await aiAPI.getTokenBalance();
      setTokenBalance(response.data.balance);
    } catch (error) {
      console.error('Error loading balance:', error);
    }
  };

  const handlePurchase = async (packageId: string) => {
    setPurchasing(packageId);
    try {
      const response = await paymentAPI.createOrder(packageId);
      const { paymentSessionId } = response.data;
      
      // Redirect to Cashfree payment page
      const cashfree = new (window as any).Cashfree(paymentSessionId);
      cashfree.redirect();
    } catch (error) {
      console.error('Error creating order:', error);
    } finally {
      setPurchasing(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-surface rounded-lg p-6 max-w-4xl w-full mx-4 max-h-screen overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Token Store</h2>
            <p className="text-gray-400">Available tokens: {tokenBalance.available}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {packages.map((pkg) => (
            <div key={pkg._id} className="bg-surfaceHighlight rounded-lg p-6 border border-gray-700">
              <h3 className="text-xl font-bold text-white mb-2">{pkg.name}</h3>
              <p className="text-gray-400 mb-4">{pkg.description}</p>
              
              <div className="mb-4">
                <span className="text-3xl font-bold text-primary">₹{pkg.price.amount}</span>
                <span className="text-gray-400 ml-2">{pkg.price.currency}</span>
              </div>
              
              <div className="mb-4">
                <span className="text-2xl font-bold text-white">{pkg.tokens}</span>
                <span className="text-gray-400 ml-2">tokens</span>
              </div>
              
              <ul className="space-y-2 mb-6">
                {pkg.features.map((feature, index) => (
                  <li key={index} className="text-gray-300 flex items-center">
                    <span className="text-primary mr-2">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
              
              <button
                onClick={() => handlePurchase(pkg._id)}
                disabled={purchasing === pkg._id}
                className="w-full bg-primary text-black font-bold py-2 px-4 rounded-md hover:bg-primaryHover disabled:opacity-50"
              >
                {purchasing === pkg._id ? 'Processing...' : 'Buy Now'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TokenStore;