import React from 'react';

export const AnalyticsDashboard: React.FC = () => {
  const stats = [
    { label: 'Total Users', value: '1,234', change: '+12%', color: 'bg-blue-500' },
    { label: 'Total Revenue', value: '₹45,678', change: '+23%', color: 'bg-green-500' },
    { label: 'Active Subscriptions', value: '567', change: '+8%', color: 'bg-purple-500' },
    { label: 'Tokens Used', value: '12,345', change: '+34%', color: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(stat => (
          <div key={stat.label} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-full ${stat.color} bg-opacity-10`}>
                <div className={`w-6 h-6 ${stat.color} rounded-full`}></div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-green-600">{stat.change}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Payments</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b text-gray-800">
              <span>john@example.com</span>
              <span className="font-semibold text-gray-900">₹99</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b text-gray-800">
              <span>jane@example.com</span>
              <span className="font-semibold text-gray-900">₹349</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">System Status</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-gray-800 font-medium">
              <span>Database</span>
              <span className="text-green-600 font-bold">✅ Connected</span>
            </div>
            <div className="flex justify-between items-center text-gray-800 font-medium">
              <span>Cashfree API</span>
              <span className="text-green-600 font-bold">✅ Active</span>
            </div>
            <div className="flex justify-between items-center text-gray-800 font-medium">
              <span>Gemini API</span>
              <span className="text-green-600 font-bold">✅ Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};