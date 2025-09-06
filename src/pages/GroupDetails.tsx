import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Users, 
  Plus, 
  DollarSign, 
  Trash2, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Receipt,
  Shuffle,
  UserPlus,
  Share2 // Import Share2 icon
} from 'lucide-react';
import NeonCard from '../components/NeonCard';
import NeonButton from '../components/NeonButton';
import LoadingSpinner from '../components/LoadingSpinner';
import SettleDebtModal from '../components/SettleDebtModal';
import AddMemberModal from '../components/AddMemberModal'; // Import AddMemberModal
import { apiService } from '../services/api';
import { Group, User, Expense, Balance, UserBalance, SimplifiedDebt, UserBalanceWithOthers } from '../types';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const GroupDetails: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate(); // Initialize useNavigate
  const [group, setGroup] = useState<Group | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [userBalance, setUserBalance] = useState<UserBalance | null>(null);
  const [userBalancesWithOthers, setUserBalancesWithOthers] = useState<any[]>([]);
  const [simplifiedDebts, setSimplifiedDebts] = useState<SimplifiedDebt[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false); // State for AddMemberModal
  const [currentUserId, setCurrentUserId] = useState<number | null>(null); // Add currentUserId state


  useEffect(() => {
    const storedUserId = localStorage.getItem('currentUserId');
    if (!storedUserId) {
      navigate('/'); // Redirect to user selection if no user is set
      return;
    }
    const userId = parseInt(storedUserId);
    setCurrentUserId(userId);

    if (groupId) {
      loadGroupData(userId); // Pass userId to loadGroupData
    }
  }, [groupId, navigate]); // Add navigate to dependency array

  const loadGroupData = async (userId: number) => { // Accept userId as parameter
    if (!groupId) return;
    
    try {
      setLoading(true);
      
      const [
        groupData,
        expensesData,
        balancesData,
        userBalanceData,
        userBalancesData,
        simplifiedData,
      ] = await Promise.all([
        apiService.getGroup(parseInt(groupId)).catch(err => { console.error("Failed to fetch group:", err); return null; }),
        apiService.getGroupExpenses(parseInt(groupId)).catch(err => { console.error("Failed to fetch expenses:", err); return []; }),
        apiService.getGroupBalances(parseInt(groupId)).catch(err => { console.error("Failed to fetch balances:", err); return []; }),
        apiService.getUserDetailedBalance(parseInt(groupId), userId).catch(err => { console.error("Failed to fetch user detailed balance:", err); return null; }),
        apiService.getUserBalancesWithOthers(parseInt(groupId), userId).catch(err => { console.error("Failed to fetch user balances with others:", err); return []; }),
        apiService.getSimplifiedDebts(parseInt(groupId)).catch(err => { console.error("Failed to fetch simplified debts:", err); return []; }),
      ]);
      
      setGroup(groupData);
      setExpenses(expensesData);
      setBalances(balancesData);
      setUserBalance(userBalanceData);
      setUserBalancesWithOthers(userBalancesData);
      setSimplifiedDebts(simplifiedData);
      
      if (!groupData) {
        setFetchError('Failed to load group details. The group might not exist or there was a server error.');
      }
    } catch (error) { // This catch block will now only be hit if Promise.all itself fails, not individual promises
      console.error('Failed to load group data due to unexpected error:', error);
      setFetchError('An unexpected error occurred while loading group data.');
    } finally {
      setLoading(false);
    }
  };

  const [fetchError, setFetchError] = useState<string | null>(null);

  const handleDeleteExpense = async (expenseId: number) => {
    try {
      await apiService.deleteExpense(expenseId);
      if (currentUserId !== null) {
        loadGroupData(currentUserId); // Pass currentUserId
      }
    } catch (error) {
      console.error('Failed to delete expense:', error);
    }
  };

  const formatCurrency = (amount: number, currency: string): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (fetchError) {
    return (
      <div className="text-center text-red-400">
        <h2 className="text-2xl font-bold mb-4">Error Loading Group</h2>
        <p className="mb-4">{fetchError}</p>
        <Link to="/">
          <NeonButton variant="primary">Back to Dashboard</NeonButton>
        </Link>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="text-center text-gray-400">
        <h2 className="text-2xl font-bold mb-4">Group not found</h2>
        <p className="mb-4">The group you are looking for might not exist or you do not have access.</p>
        <Link to="/">
          <NeonButton variant="primary">Back to Dashboard</NeonButton>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Group Header */}
      <NeonCard glowColor="purple" className="text-center">
        <div className="flex items-center justify-center space-x-4 mb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
            <Users className="h-8 w-8 text-white" />
          </div>
          <div className="text-left">
            <h1 className="text-3xl font-bold text-white">{group.name}</h1>
            <p className="text-gray-400">{group.currency} • {group.members?.length || 0} members</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-4 justify-center">
          <NeonButton variant="primary" onClick={() => setShowAddMemberModal(true)}> {/* Open AddMemberModal */}
            <UserPlus size={16} className="mr-2" />
            Add Member
          </NeonButton>
          <NeonButton 
            variant="secondary"
            onClick={() => {
              const joinLink = `${window.location.origin}/join-group/${groupId}`;
              navigator.clipboard.writeText(joinLink);
              alert('Group join link copied to clipboard!');
            }}
          >
            <Share2 size={16} className="mr-2" />
            Share Link
          </NeonButton>
          <Link to={`/groups/${groupId}/expenses/new`}>
            <NeonButton variant="secondary">
              <Plus size={16} className="mr-2" />
              Add Expense
            </NeonButton>
          </Link>
          <NeonButton 
            variant="secondary"
            onClick={() => setShowSettleModal(true)}
          >
  
            <DollarSign size={16} className="mr-2" />
            Settle Debt
          </NeonButton>
        </div>
      </NeonCard>

      {/* User Balance Summary */}
      {userBalance && (
        <NeonCard glowColor="cyan">
          <h2 className="text-xl font-semibold text-white mb-4">Your Balance in This Group</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-gray-400 text-sm">Total Paid</p>
              <p className="text-2xl font-bold text-green-400">
                {formatCurrency(userBalance.totalPaid, group.currency)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">Total Owed</p>
              <p className="text-2xl font-bold text-red-400">
                {formatCurrency(userBalance.totalOwed, group.currency)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-sm">Net Balance</p>
              <p className={`text-2xl font-bold ${
                userBalance.netBalance > 0 ? 'text-green-400' : 
                userBalance.netBalance < 0 ? 'text-red-400' : 'text-gray-400'
              }`}>
                {formatCurrency(userBalance.netBalance, group.currency)}
              </p>
            </div>
          </div>
        </NeonCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Group Balances */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4 bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent">
            Group Balances
          </h2>
          <div className="space-y-4">
            {balances.map((balance) => {
              console.log('GroupDetails: Processing balance:', balance); // Debug log
              return (
                <NeonCard 
                  key={balance.userId} 
                  glowColor={balance.netBalance > 0 ? 'green' : balance.netBalance < 0 ? 'pink' : 'cyan'}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-white">
                          {balance.userName ? balance.userName.charAt(0).toUpperCase() : 'U'}
                        </span>
                      </div>
                      <span className="text-white font-medium">{balance.userName}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                    {balance.netBalance > 0 && <TrendingUp className="h-4 w-4 text-green-400" />}
                    {balance.netBalance < 0 && <TrendingDown className="h-4 w-4 text-red-400" />}
                    <span className={`font-semibold ${
                      balance.netBalance > 0 ? 'text-green-400' : 
                      balance.netBalance < 0 ? 'text-red-400' : 'text-gray-400'
                    }`}>
                      {balance.netBalance === 0 ? 'Settled' : formatCurrency(Math.abs(balance.netBalance), group.currency)}
                    </span>
                  </div>
                </div>
              </NeonCard>
              );
            })}
          </div>
        </div>

        {/* Simplified Debts */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4 bg-gradient-to-r from-pink-400 to-purple-500 bg-clip-text text-transparent">
            Suggested Settlements
          </h2>
          <div className="space-y-4">
            {simplifiedDebts.length === 0 ? (
              <NeonCard className="text-center">
                <Shuffle className="h-12 w-12 text-gray-500 mx-auto mb-2" />
                <p className="text-gray-400">Everyone is settled up!</p>
              </NeonCard>
            ) : (
              simplifiedDebts.map((debt, index) => (
                <NeonCard key={index} glowColor="pink">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white">
                        <span className="font-semibold">{debt.from?.name || 'Unknown'}</span> owes{' '}
                        <span className="font-semibold">{debt.to?.name || 'Unknown'}</span>
                      </p>
                    </div>
                    <span className="text-pink-400 font-bold">
                      {formatCurrency(debt.amount, group.currency)}
                    </span>
                  </div>
                </NeonCard>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Expenses List */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-6 bg-gradient-to-r from-green-400 to-cyan-500 bg-clip-text text-transparent">
          Recent Expenses
        </h2>
        {expenses.length === 0 ? (
          <NeonCard className="text-center">
            <Receipt className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No Expenses Yet</h3>
            <p className="text-gray-500 mb-4">Add your first expense to get started</p>
            <Link to={`/groups/${groupId}/expenses/new`}>
              <NeonButton variant="primary">
                Add Expense
              </NeonButton>
            </Link>
          </NeonCard>
        ) : (
          <div className="space-y-4">
            {expenses.map((expense) => (
              <NeonCard key={expense.id} glowColor="green">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Receipt className="h-5 w-5 text-green-400" />
                      <span className="text-white font-semibold">{expense.description}</span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                      <span>Paid by {expense.paidBy.name}</span>
                      <span className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(expense.createdAt)}</span>
                      </span>
                      <span>{expense.splitType?.toLowerCase() || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-green-400 font-bold text-lg">
                      {formatCurrency(expense.amount, expense.currency)}
                    </span>
                    <button
                      onClick={() => handleDeleteExpense(expense.id)}
                      className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-500/20 transition-all duration-200"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </NeonCard>
            ))}
          </div>
        )}
      </div>

      {/* Settle Debt Modal */}
      {group && currentUserId !== null && ( // Ensure currentUserId is not null
        <SettleDebtModal
          isOpen={showSettleModal}
          onClose={() => setShowSettleModal(false)}
          group={group}
          onSettled={() => loadGroupData(currentUserId)} // Pass currentUserId to onSettled
          currentUserId={currentUserId} // Pass currentUserId as prop
        />
      )}

      {/* Add Member Modal */}
      {group && currentUserId !== null && (
        <AddMemberModal
          isOpen={showAddMemberModal}
          onClose={() => setShowAddMemberModal(false)}
          groupId={parseInt(groupId!)}
          existingMembers={group.members || []}
          onMemberAdded={() => loadGroupData(currentUserId)}
        />
      )}
    </div>
  );
};

export default GroupDetails;
