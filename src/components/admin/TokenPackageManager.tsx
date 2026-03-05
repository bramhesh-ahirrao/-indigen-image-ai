import React, { useState } from 'react';

interface TokenPackage {
  id: number;
  name: string;
  tokens: number;
  price_amount: number;
  price_currency: string;
  type: 'one_time' | 'subscription' | 'bonus';
  description: string;
  is_active: boolean;
}

export const TokenPackageManager: React.FC = () => {
  const [packages, setPackages] = useState<TokenPackage[]>([
    { id: 1, name: 'Starter Pack', tokens: 50, price_amount: 99, price_currency: 'INR', type: 'one_time', description: '50 tokens for beginners', is_active: true },
    { id: 2, name: 'Creator Pack', tokens: 200, price_amount: 349, price_currency: 'INR', type: 'one_time', description: '200 tokens for creators', is_active: true },
    { id: 3, name: 'Monthly Basic', tokens: 100, price_amount: 199, price_currency: 'INR', type: 'subscription', description: '100 tokens per month', is_active: true },
  ]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Token Package Management</h2>
      <div className="grid gap-4">
        {packages.map(pkg => (
          <div key={pkg.id} className="border rounded-lg p-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-gray-900 font-bold text-lg">{pkg.name}</h3>
                <p className="text-sm text-gray-700 font-medium">{pkg.description}</p>
                <p className="text-xl font-extrabold text-blue-700">₹{pkg.price_amount} - {pkg.tokens} tokens</p>
              </div>
              <div className="flex space-x-2">
                <button className="bg-blue-500 text-white px-3 py-1 rounded text-sm">Edit</button>
                <button className="bg-red-500 text-white px-3 py-1 rounded text-sm">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};