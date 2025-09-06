import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Plus, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import NeonCard from '../components/NeonCard';
import NeonButton from '../components/NeonButton';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { User, Group, Balance } from '../types';

const Dashboard: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [groupBalances, setGroupBalances] = useState<{ [groupId: number]: Balance[] }>({});
  const [userNames, setUserNames] = useState<{ [userId: number]: string }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    const storedUserId = localStorage.getItem('currentUserId');
    if (!storedUserId) {
      navigate('/'); // Redirect to user selection if no user is set
      return;
    }
    const userId = parseInt(storedUserId);
    loadDashboardData(userId);
  }, [navigate]);

  const loadDashboardData = async (currentUserId: number) => {
    try {
      setLoading(true);
      setError('');
      
      // Load user data
      try {
        const userData = await apiService.getUser(currentUserId);
        setCurrentUser(userData);
      } catch (userError) {
        console.error('Failed to load user data:', userError);
        setError('Failed to load current user data. Please try selecting a user again.');
        setLoading(false);
        return;
      }
      
      // Load groups
      const groupsData = await apiService.getGroups();
      // Filter groups where user is a member (if members data is available)
      const userGroups = groupsData.filter((group: Group) => 
        !group.members || group.members.some(member => member.id === currentUserId)
      );
      setGroups(userGroups);
      
      // Load balances for each group
      const balances: { [groupId: number]: Balance[] } = {};
      const allUserIds = new Set<number>();
      
      for (const group of userGroups) {
        try {
          const groupBalanceData = await apiService.getGroupBalances(group.id);
          balances[group.id] = groupBalanceData;
          
          // Collect user IDs for name lookup
          groupBalanceData.forEach((balance: Balance) => {
            allUserIds.add(balance.userId);
          });
        } catch (error) {
          console.error(`Failed to load balances for group ${group.id}:`, error);
          balances[group.id] = [];
        }
      }
      setGroupBalances(balances);
      
      // Load user names
      if (allUserIds.size > 0) {
        try {
          const names = await apiService.getUserNames(Array.from(allUserIds));
          setUserNames(names);
        } catch (error) {
          console.error('Failed to load user names:', error);
        }
      }
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setError('Failed to load dashboard data. Please make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const getUserNetBalance = (groupId: number): number => {
    const balances = groupBalances[groupId] || [];
    const userBalance = balances.find(b => b.userId === currentUser?.id);
    return userBalance?.netBalance || 0;
  };


  const formatCurrency = (amount: number, currency: string): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="text-center">
        <NeonCard glowColor="pink">
          <h2 className="text-2xl font-bold text-red-400 mb-4">Connection Error</h2>
          <p className="text-gray-300 mb-4">{error}</p>
          <NeonButton variant="primary" onClick={() => {
            const storedUserId = localStorage.getItem('currentUserId');
            if (storedUserId) {
              loadDashboardData(parseInt(storedUserId));
            } else {
              navigate('/');
            }
          }}>
            Retry
          </NeonButton>
        </NeonCard>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* User Profile Card */}
      {currentUser && (
        <NeonCard glowColor="purple" className="text-center">
          <div className="flex items-center justify-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {currentUser.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="text-left">
              <h2 className="text-2xl font-bold text-white">{currentUser.name}</h2>
              <p className="text-gray-400">{currentUser.email}</p>
            </div>
          </div>
        </NeonCard>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <NeonCard glowColor="cyan">
          <div className="text-center">
            <Plus className="h-12 w-12 text-cyan-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Create New Group</h3>
            <p className="text-gray-400 mb-4">Start a new expense group with friends</p>
            <Link to="/groups/new">
              <NeonButton variant="primary" className="w-full">
                Create Group
              </NeonButton>
            </Link>
          </div>
        </NeonCard>

        <NeonCard glowColor="green">
          <div className="text-center">
            <Users className="h-12 w-12 text-green-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Join Group</h3>
            <p className="text-gray-400 mb-4">Join an existing group by invitation</p>
            <NeonButton variant="secondary" className="w-full">
              Join Group
            </NeonButton>
          </div>
        </NeonCard>
      </div>

      {/* My Groups */}
      <div>
        <h2 className="text-3xl font-bold text-white mb-6 bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent">
          My Groups
        </h2>
        
        {groups.length === 0 ? (
          <NeonCard className="text-center">
            <Users className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No Groups Yet</h3>
            <p className="text-gray-500 mb-4">Create your first group to start tracking expenses</p>
            <Link to="/groups/new">
              <NeonButton variant="primary">
                Create Your First Group
              </NeonButton>
            </Link>
          </NeonCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => {
              const netBalance = getUserNetBalance(group.id);
              const isPositive = netBalance > 0;
              const isNegative = netBalance < 0;
              
              return (
                <NeonCard 
                  key={group.id} 
                  glowColor={isPositive ? 'green' : isNegative ? 'pink' : 'cyan'}
                  onClick={() => window.location.href = `/groups/${group.id}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-1">{group.name}</h3>
                      <p className="text-gray-400 text-sm">
                        {group.currency} • {group.members?.length || 0} members
                      </p>
                    </div>
                    <Users className="h-6 w-6 text-gray-400" />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {isPositive && <TrendingUp className="h-5 w-5 text-green-400" />}
                    {isNegative && <TrendingDown className="h-5 w-5 text-red-400" />}
                    {!isPositive && !isNegative && <DollarSign className="h-5 w-5 text-gray-400" />}
                    
                    <span className={`font-semibold ${
                      isPositive ? 'text-green-400' : 
                      isNegative ? 'text-red-400' : 
                      'text-gray-400'
                    }`}>
                      {netBalance === 0 ? 'Settled up' : formatCurrency(Math.abs(netBalance), group.currency)}
                    </span>
                  </div>
                  
                  {netBalance !== 0 && (
                    <p className="text-sm text-gray-400 mt-1">
                      {isPositive ? 'You are owed' : 'You owe'}
                    </p>
                  )}
                </NeonCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
