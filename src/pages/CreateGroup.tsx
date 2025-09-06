import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users } from 'lucide-react';
import NeonCard from '../components/NeonCard';
import NeonButton from '../components/NeonButton';
import { apiService } from '../services/api';

const CreateGroup: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    currency: 'USD',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
    { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Group name is required');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const currentUserId = apiService.getCurrentUserId();
      if (currentUserId === null) {
        setError('No user selected. Please select a user first.');
        setLoading(false);
        return;
      }

      const newGroup = await apiService.createGroup({ ...formData, creatorId: currentUserId });
      // Explicitly add the creator as a member after group creation
      await apiService.addMemberToGroup(newGroup.id, currentUserId);
      alert(`Group "${newGroup.name}" created successfully!`); // Notification
      navigate('/dashboard'); // Navigate to dashboard
    } catch (error) {
      console.error('Failed to create group:', error);
      setError('Failed to create group. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <Users className="h-16 w-16 text-cyan-400 mx-auto mb-4" />
        <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent">
          Create New Group
        </h1>
        <p className="text-gray-400 mt-2">Start tracking expenses with your friends</p>
      </div>

      <NeonCard glowColor="cyan">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
              Group Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter group name..."
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg 
                       text-white placeholder-gray-400 focus:border-cyan-400 focus:ring-2 
                       focus:ring-cyan-400/20 transition-all duration-200"
              required
            />
          </div>

          <div>
            <label htmlFor="currency" className="block text-sm font-medium text-gray-300 mb-2">
              Currency
            </label>
            <select
              id="currency"
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg 
                       text-white focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 
                       transition-all duration-200"
            >
              {currencies.map((currency) => (
                <option key={currency.code} value={currency.code} className="bg-gray-800">
                  {currency.symbol} {currency.code} - {currency.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex space-x-4 pt-4">
            <NeonButton
              type="button"
              variant="secondary"
              onClick={() => navigate('/')}
              className="flex-1"
            >
              Cancel
            </NeonButton>
            <NeonButton
              type="submit"
              variant="primary"
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Creating...' : 'Create Group'}
            </NeonButton>
          </div>
        </form>
      </NeonCard>
    </div>
  );
};

export default CreateGroup;
