import React, { useState } from 'react';

interface Setting {
  key: string;
  value: string;
  description: string;
}

export const SystemSettings: React.FC = () => {
  const [settings, setSettings] = useState<Setting[]>([
    { key: 'site_name', value: 'Indigen Image AI', description: 'Website name' },
    { key: 'contact_email', value: 'support@indigenai.com', description: 'Contact email' },
    { key: 'max_tokens_per_day', value: '1000', description: 'Max tokens per user per day' },
    { key: 'enable_registration', value: 'true', description: 'Allow new registrations' },
    { key: 'cashfree_environment', value: 'sandbox', description: 'Cashfree environment' },
  ]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">System Settings</h2>
      <div className="space-y-4">
        {settings.map(setting => (
          <div key={setting.key} className="border rounded-lg p-4">
            <label className="block text-sm font-bold text-gray-900">{setting.description}</label>
            <div className="mt-1 flex items-center space-x-2">
              <input
                type="text"
                value={setting.value}
                onChange={(e) => setSettings(settings.map(s =>
                  s.key === setting.key ? { ...s, value: e.target.value } : s
                ))}
                className="flex-1 border border-gray-300 rounded-md shadow-sm py-2 px-3 font-medium text-gray-900"
              />
              <button className="bg-blue-500 text-white px-3 py-1 rounded text-sm font-bold">Save</button>
            </div>
            <p className="text-xs text-gray-700 font-bold mt-1 uppercase tracking-tighter">Key: {setting.key}</p>
          </div>
        ))}
      </div>
    </div>
  );
};