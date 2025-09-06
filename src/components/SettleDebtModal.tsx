import React, { useState, useEffect } from 'react';
import { X, DollarSign } from 'lucide-react';
import NeonCard from './NeonCard';
import NeonButton from './NeonButton';
import { apiService } from '../services/api';
import { Group, UserBalanceWithOthers } from '../types';

interface SettleDebtModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: Group;
  onSettled: () => void;
  currentUserId: number; // Add currentUserId prop
}

const SettleDebtModal: React.FC<SettleDebtModalProps> = ({
  isOpen,
  onClose,
  group,
  onSettled,
  currentUserId, // Destructure currentUserId
}) => {
  const [formData, setFormData] = useState({
    payerId: currentUserId, // Use currentUserId
    receiverId: '',
    amount: '',
    description: 'Debt settlement',
  });
  const [userBalances, setUserBalances] = useState<UserBalanceWithOthers[]>([]); // Explicitly initialize as empty array
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadUserBalances();
    }
  }, [isOpen, group.id, currentUserId]); // Add currentUserId to dependency array

  const loadUserBalances = async () => {
    try {
      setLoading(true);
      const balances = await apiService.getUserBalancesWithOthers(group.id, currentUserId); // Use currentUserId
      setUserBalances(Array.isArray(balances) ? balances : []);
    } catch (error) {
      console.error('Failed to load user balances:', error);
      setError('Failed to load balance information');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.receiverId || !formData.amount) {
      setError('Please fill in all required fields');
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    // Validate against actual owed amount
    const receiverBalance = userBalances.find(b => b.otherUserId === parseInt(formData.receiverId));
    if (receiverBalance && receiverBalance.balance >= 0) {
      setError('You do not owe money to this person');
      return;
    }

    if (receiverBalance && amount > Math.abs(receiverBalance.balance)) {
      setError(`You can only settle up to ${Math.abs(receiverBalance.balance)} ${group.currency}`);
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      
      await apiService.settleDebt({
        payerId: formData.payerId,
        receiverId: parseInt(formData.receiverId),
        amount,
        currency: group.currency,
        description: formData.description,
        groupId: group.id,
      });
      
      onSettled();
      onClose();
      
      // Reset form
      setFormData({
        payerId: currentUserId, // Use currentUserId
        receiverId: '',
        amount: '',
        description: 'Debt settlement',
      });
    } catch (error) {
      console.error('Failed to settle debt:', error);
      setError('Failed to settle debt. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReceiverChange = (receiverId: string) => {
    setFormData({ ...formData, receiverId });
    
    // Auto-fill amount with owed amount
    const balance = userBalances.find(b => b.otherUserId === parseInt(receiverId));
    if (balance && balance.balance < 0) {
      setFormData(prev => ({ 
        ...prev, 
        receiverId,
        amount: Math.abs(balance.balance).toString()
      }));
    }
  };

  if (!isOpen) return null;

  // Filter to only show people the current user owes money to
  const owedBalances = userBalances ? userBalances.filter(balance => balance.balance < 0 && balance.otherUserId !== currentUserId) : [];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-md">
        <NeonCard glowColor="green">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-6 w-6 text-green-400" />
              <h2 className="text-xl font-bold text-white">Settle Debt</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-400 mx-auto"></div>
              <p className="text-gray-400 mt-2">Loading balances...</p>
            </div>
          ) : owedBalances.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400">You don't owe money to anyone in this group!</p>
              <NeonButton variant="secondary" onClick={onClose} className="mt-4">
                Close
              </NeonButton>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Settle debt with
                </label>
                <select
                  value={formData.receiverId}
                  onChange={(e) => handleReceiverChange(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg 
                           text-white focus:border-green-400 focus:ring-2 focus:ring-green-400/20 
                           transition-all duration-200"
                  required
                >
                  <option value="">Select person...</option>
                  {owedBalances.map((balance) => (
                    <option key={balance.otherUserId} value={balance.otherUserId}>
                      {balance.otherUserName} (You owe {Math.abs(balance.balance)} {balance.currency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Amount ({group.currency})
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg 
                           text-white placeholder-gray-400 focus:border-green-400 focus:ring-2 
                           focus:ring-green-400/20 transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Debt settlement"
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg 
                           text-white placeholder-gray-400 focus:border-green-400 focus:ring-2 
                           focus:ring-green-400/20 transition-all duration-200"
                />
              </div>

              <div className="flex space-x-4 pt-4">
                <NeonButton
                  type="button"
                  variant="secondary"
                  onClick={onClose}
                  className="flex-1"
                >
                  Cancel
                </NeonButton>
                <NeonButton
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  className="flex-1"
                >
                  {submitting ? 'Settling...' : 'Settle Debt'}
                </NeonButton>
              </div>
            </form>
          )}
        </NeonCard>
      </div>
    </div>
  );
};

export default SettleDebtModal;
