import React, { useState, useEffect } from 'react';

interface ApiKey {
  id: number;
  service_name: string;
  key_name: string;
  key_value: string;
  is_active: boolean;
  description: string;
}

export const ApiKeyManager: React.FC = () => {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingKey, setEditingKey] = useState<ApiKey | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadApiKeys();
  }, []);

  const loadApiKeys = async () => {
    try {
      // Simulate API call - replace with actual admin API
      const mockKeys: ApiKey[] = [
        {
          id: 1,
          service_name: 'google',
          key_name: 'gemini_api_key',
          key_value: 'your-gemini-api-key-here',
          is_active: true,
          description: 'Google Gemini API key for AI generation'
        },
        {
          id: 2,
          service_name: 'cashfree',
          key_name: 'app_id',
          key_value: 'your-cashfree-app-id',
          is_active: true,
          description: 'Cashfree payment gateway App ID'
        },
        {
          id: 3,
          service_name: 'cashfree',
          key_name: 'secret_key',
          key_value: 'your-cashfree-secret-key',
          is_active: true,
          description: 'Cashfree payment gateway Secret Key'
        },
        {
          id: 4,
          service_name: 'cashfree',
          key_name: 'webhook_secret',
          key_value: 'your-cashfree-webhook-secret',
          is_active: true,
          description: 'Cashfree webhook secret for verification'
        }
      ];
      setApiKeys(mockKeys);
    } catch (error) {
      console.error('Error loading API keys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (key: ApiKey) => {
    try {
      // Simulate API call - replace with actual admin API
      if (editingKey) {
        setApiKeys(apiKeys.map(k => k.id === key.id ? key : k));
      } else {
        setApiKeys([...apiKeys, { ...key, id: Date.now() }]);
      }
      setEditingKey(null);
      setShowForm(false);
    } catch (error) {
      console.error('Error saving API key:', error);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      setApiKeys(apiKeys.map(k => 
        k.id === id ? { ...k, is_active: !k.is_active } : k
      ));
    } catch (error) {
      console.error('Error toggling API key:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this API key?')) {
      try {
        setApiKeys(apiKeys.filter(k => k.id !== id));
      } catch (error) {
        console.error('Error deleting API key:', error);
      }
    }
  };

  const getServiceColor = (service: string) => {
    const colors: { [key: string]: string } = {
      google: 'bg-blue-100 text-blue-800',
      cashfree: 'bg-green-100 text-green-800',
      email: 'bg-purple-100 text-purple-800',
      analytics: 'bg-orange-100 text-orange-800'
    };
    return colors[service] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="text-center py-8">Loading API keys...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">API Key Management</h2>
        <button
          onClick={() => { setShowForm(true); setEditingKey(null); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Add New Key
        </button>
      </div>

      <div className="space-y-4">
        {apiKeys.map((key) => (
          <div key={key.id} className="border rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getServiceColor(key.service_name)}`}>
                    {key.service_name.toUpperCase()}
                  </span>
                  <span className="font-medium text-gray-900">{key.key_name}</span>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    key.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {key.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{key.description}</p>
                <div className="text-sm font-mono bg-gray-50 p-2 rounded">
                  {key.key_value ? `${key.key_value.substring(0, 20)}...` : 'Not configured'}
                </div>
              </div>
              <div className="flex space-x-2 ml-4">
                <button
                  onClick={() => handleToggle(key.id)}
                  className={`px-3 py-1 rounded text-sm ${
                    key.is_active ? 'bg-yellow-500 text-white' : 'bg-green-500 text-white'
                  }`}
                >
                  {key.is_active ? 'Disable' : 'Enable'}
                </button>
                <button
                  onClick={() => { setEditingKey(key); setShowForm(true); }}
                  className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(key.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {editingKey ? 'Edit API Key' : 'Add New API Key'}
            </h3>
            <ApiKeyForm
              keyData={editingKey}
              onSave={handleSave}
              onCancel={() => { setShowForm(false); setEditingKey(null); }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

const ApiKeyForm: React.FC<{
  keyData: ApiKey | null;
  onSave: (key: ApiKey) => void;
  onCancel: () => void;
}> = ({ keyData, onSave, onCancel }) => {
  const [formData, setFormData] = useState<ApiKey>(
    keyData || {
      id: 0,
      service_name: '',
      key_name: '',
      key_value: '',
      is_active: true,
      description: ''
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Service Name</label>
        <select
          value={formData.service_name}
          onChange={(e) => setFormData({ ...formData, service_name: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          required
        >
          <option value="">Select service</option>
          <option value="google">Google</option>
          <option value="cashfree">Cashfree</option>
          <option value="email">Email</option>
          <option value="analytics">Analytics</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Key Name</label>
        <input
          type="text"
          value={formData.key_name}
          onChange={(e) => setFormData({ ...formData, key_name: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Key Value</label>
        <input
          type="text"
          value={formData.key_value}
          onChange={(e) => setFormData({ ...formData, key_value: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          rows={3}
        />
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          checked={formData.is_active}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label className="ml-2 block text-sm text-gray-900">Active</label>
      </div>

      <div className="flex space-x-3">
        <button
          type="submit"
          className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};