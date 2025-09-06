import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Receipt, DollarSign } from 'lucide-react';
import NeonCard from '../components/NeonCard';
import NeonButton from '../components/NeonButton';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiService } from '../services/api';
import { Group, User } from '../types';

const AddExpense: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    paidBy: currentUserId || 0, // Initialize with 0 or handle null
    splitType: 'EQUAL' as 'EQUAL' | 'EXACT' | 'PERCENTAGE',
  });
  
  const [splitDetails, setSplitDetails] = useState<{ [userId: number]: string }>({});

  useEffect(() => {
    const storedUserId = localStorage.getItem('currentUserId');
    if (!storedUserId) {
      navigate('/'); // Redirect to user selection if no user is set
      return;
    }
    const userId = storedUserId ? parseInt(storedUserId) : null;
    setCurrentUserId(userId);

    if (groupId && userId !== null) { // Only load if groupId and userId are valid
      loadGroupData(userId);
    } else {
      setLoading(false); // Ensure loading is false if data cannot be loaded
    }
  }, [groupId, navigate]); // Add navigate to dependency array

  const loadGroupData = async (userId: number) => { // Accept userId as parameter
    if (!groupId) {
      setLoading(false); // Ensure loading is false if groupId is missing
      return;
    }
    
    console.log('AddExpense: Loading group data for groupId:', groupId, 'and userId:', userId); // Debug log

    try {
      setLoading(true);
      const groupData = await apiService.getGroup(parseInt(groupId));
      setGroup(groupData);
      
      // Initialize split details for exact/percentage splits
      if (groupData.members) {
        const initialSplit: { [userId: number]: string } = {};
        groupData.members.forEach((member: { id: string | number; name: string }) => { // Explicitly define member type
          initialSplit[Number(member.id)] = '';
        });
        setSplitDetails(initialSplit);
      }
      // Set paidBy to currentUserId if it's a member of the group
      if (groupData.members?.some((member: { id: number; }) => member.id === userId)) { // Use userId parameter
        setFormData(prev => ({ ...prev, paidBy: userId }));
      } else if (groupData.members && groupData.members.length > 0) {
        // If current user is not a member, default to the first member
        setFormData(prev => ({ ...prev, paidBy: groupData.members[0].id }));
      }
    } catch (error) {
      console.error('Failed to load group data:', error);
      setError('Failed to load group data');
    } finally {
      setLoading(false);
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.description.trim() || !formData.amount) {
      setError('Please fill in all required fields');
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    // Validate split details for exact and percentage splits
    if (formData.splitType !== 'EQUAL') {
      const members = group?.members || [];
      let totalSplit = 0;
      const splitData: { [userId: number]: number } = {};
      
      for (const member of members) {
        const value = parseFloat(splitDetails[member.id] || '0');
        if (isNaN(value) || value < 0) {
          setError(`Please enter a valid ${formData.splitType.toLowerCase()} for ${member.name}`);
          return;
        }
        splitData[member.id] = value;
        totalSplit += value;
      }
      
      if (formData.splitType === 'EXACT' && Math.abs(totalSplit - amount) > 0.01) {
        setError('Exact amounts must sum to the total expense amount');
        return;
      }
      
      if (formData.splitType === 'PERCENTAGE' && Math.abs(totalSplit - 100) > 0.01) {
        setError('Percentages must sum to 100%');
        return;
      }
    }

    console.log('AddExpense: Submitting expense with data:', {
      description: formData.description.trim(),
      amount,
      currency: group?.currency || 'USD',
      paidBy: formData.paidBy,
      groupId: parseInt(groupId!),
      splitType: formData.splitType,
      membersInGroup: group?.members // Log members to check paidBy validity
    });

    try {
      setSubmitting(true);
      setError('');
      
      const expenseData = {
        description: formData.description.trim(),
        amount,
        currency: group?.currency || 'USD', // Provide a default or ensure it's always a string
        paidBy: formData.paidBy,
        groupId: parseInt(groupId!),
        splitType: formData.splitType,
        ...(formData.splitType !== 'EQUAL' && {
          splitDetails: Object.fromEntries(
            Object.entries(splitDetails).map(([userId, value]) => [
              parseInt(userId),
              parseFloat(value) || 0
            ])
          )
        })
      };
      
      await apiService.createExpense(expenseData);
      navigate(`/groups/${groupId}`);
    } catch (error) {
      console.error('Failed to create expense:', error);
      setError('Failed to create expense. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSplitDetailChange = (userId: number, value: string) => {
    setSplitDetails({
      ...splitDetails,
      [userId]: value,
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!group) {
    return (
      <div className="text-center text-gray-400">
        <h2 className="text-2xl font-bold mb-4">Group not found</h2>
        <NeonButton variant="primary" onClick={() => navigate('/')}>
          Back to Dashboard
        </NeonButton>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <Receipt className="h-16 w-16 text-green-400 mx-auto mb-4" />
        <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-cyan-500 bg-clip-text text-transparent">
          Add Expense
        </h1>
        <p className="text-gray-400 mt-2">Record a new expense for {group.name}</p>
      </div>

      <NeonCard glowColor="green">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
              Description
            </label>
            <input
              type="text"
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What was this expense for?"
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg 
                       text-white placeholder-gray-400 focus:border-green-400 focus:ring-2 
                       focus:ring-green-400/20 transition-all duration-200"
              required
            />
          </div>

          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-300 mb-2">
              Amount ({group.currency})
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-6 w-6 text-gray-400" />
              <input
                type="number"
                step="0.01"
                id="amount"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0.00"
                className="w-full pl-12 pr-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg 
                         text-white placeholder-gray-400 focus:border-green-400 focus:ring-2 
                         focus:ring-green-400/20 transition-all duration-200"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="paidBy" className="block text-sm font-medium text-gray-300 mb-2">
              Paid by
            </label>
            <select
              id="paidBy"
              value={formData.paidBy}
              onChange={(e) => setFormData({ ...formData, paidBy: parseInt(e.target.value) })}
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg 
                       text-white focus:border-green-400 focus:ring-2 focus:ring-green-400/20 
                       transition-all duration-200"
            >
              {group.members?.map((member) => (
                <option key={member.id} value={member.id} className="bg-gray-800">
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              How should this be split?
            </label>
            <div className="space-y-2">
              {(['EQUAL', 'EXACT', 'PERCENTAGE'] as const).map((splitType) => (
                <label key={splitType} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="splitType"
                    value={splitType}
                    checked={formData.splitType === splitType}
                    onChange={(e) => setFormData({ ...formData, splitType: e.target.value as any })}
                    className="text-green-400 focus:ring-green-400/20"
                  />
                  <span className="text-gray-300">
                    {splitType === 'EQUAL' && 'Equal split'}
                    {splitType === 'EXACT' && 'Exact amounts'}
                    {splitType === 'PERCENTAGE' && 'Percentage split'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {formData.splitType !== 'EQUAL' && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">
                Split Details ({formData.splitType === 'PERCENTAGE' ? '%' : group.currency})
              </h3>
              <div className="space-y-3">
                {group.members?.map((member) => (
                  <div key={member.id} className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-cyan-500 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-white">
                        {member.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-gray-300 flex-1">{member.name}</span>
                    <input
                      type="number"
                      step="0.01"
                      value={splitDetails[member.id] || ''}
                      onChange={(e) => handleSplitDetailChange(member.id, e.target.value)}
                      placeholder={formData.splitType === 'PERCENTAGE' ? '0' : '0.00'}
                      className="w-24 px-3 py-2 bg-gray-800/50 border border-gray-600 rounded-lg 
                               text-white placeholder-gray-400 focus:border-green-400 focus:ring-2 
                               focus:ring-green-400/20 transition-all duration-200"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex space-x-4 pt-4">
            <NeonButton
              type="button"
              variant="secondary"
              onClick={() => navigate(`/groups/${groupId}`)}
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
              {submitting ? 'Adding...' : 'Add Expense'}
            </NeonButton>
          </div>
        </form>
      </NeonCard>
    </div>
  );
};

export default AddExpense;
