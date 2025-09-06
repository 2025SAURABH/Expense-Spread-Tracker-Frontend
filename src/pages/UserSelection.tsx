import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NeonCard from '../components/NeonCard';
import NeonButton from '../components/NeonButton';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiService } from '../services/api';
import { User } from '../types';

const UserSelection: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [showCreateUserForm, setShowCreateUserForm] = useState(false); // New state for form visibility
  const [newUserName, setNewUserName] = useState(''); // New state for new user name
  const [newUserEmail, setNewUserEmail] = useState(''); // New state for new user email
  const [creatingUser, setCreatingUser] = useState(false); // New state for loading during user creation
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      // In a real application, you'd have an endpoint to list all users.
      // For this example, we'll try to fetch a few known user IDs.
      const userIdsToFetch = [1, 2, 3, 4, 5]; // Example user IDs
      const fetchedUsers = await Promise.all(
        userIdsToFetch.map(id =>
          apiService.getUser(id).catch(() => null) // Catch individual user fetch errors
        )
      );
      setUsers(fetchedUsers.filter(Boolean) as User[]); // Filter out nulls
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError('Failed to load users. Please ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [showCreateUserForm]); // Add showCreateUserForm to dependency array to re-fetch users when form is closed

  const handleCreateUser = async () => {
    if (!newUserName.trim() || !newUserEmail.trim()) {
      setError('Please enter both name and email for the new user.');
      return;
    }
    setCreatingUser(true);
    setError('');
    try {
      const newUser = await apiService.createUser({ name: newUserName, email: newUserEmail });
      if (newUser) {
        alert(`User ${newUser.name} created with ID: ${newUser.id}`);
        setNewUserName('');
        setNewUserEmail('');
        setShowCreateUserForm(false); // Hide form after creation
        fetchUsers(); // Re-fetch users to include the new one
      }
    } catch (err) {
      console.error('Failed to create user:', err);
      setError('Failed to create user. Please try again.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleUserSelect = (userId: number) => {
    setSelectedUserId(userId);
  };

  const handleProceed = () => {
    if (selectedUserId) {
      localStorage.setItem('currentUserId', selectedUserId.toString());
      navigate('/dashboard');
    } else {
      setError('Please select a user to proceed.');
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="text-center">
        <NeonCard glowColor="pink">
          <h2 className="text-2xl font-bold text-red-400 mb-4">Error</h2>
          <p className="text-gray-300 mb-4">{error}</p>
          <NeonButton variant="primary" onClick={() => window.location.reload()}>
            Retry
          </NeonButton>
        </NeonCard>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <NeonCard glowColor="purple" className="w-full max-w-md text-center">
        <h2 className="text-3xl font-bold text-white mb-6">Select or Create User</h2>
        <p className="text-gray-400 mb-8">
          Select an existing user or create a new one to proceed to the dashboard.
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          {users.length > 0 ? (
            users.map((user) => (
              <NeonButton
                key={user.id}
                variant={selectedUserId === user.id ? 'primary' : 'secondary'}
                onClick={() => handleUserSelect(user.id)}
                className="w-full"
              >
                {user.name} (ID: {user.id})
              </NeonButton>
            ))
          ) : (
            <p className="col-span-2 text-gray-500">No users found. Try creating one below.</p>
          )}
        </div>

        <NeonButton
          variant="secondary"
          onClick={() => setShowCreateUserForm(!showCreateUserForm)}
          className="w-full mb-4"
        >
          {showCreateUserForm ? 'Hide Create User Form' : 'Create New User'}
        </NeonButton>

        {showCreateUserForm && (
          <div className="space-y-4 mt-6">
            <input
              type="text"
              placeholder="New User Name"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg
                         text-white placeholder-gray-400 focus:border-purple-400 focus:ring-2
                         focus:ring-purple-400/20 transition-all duration-200"
            />
            <input
              type="email"
              placeholder="New User Email"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg
                         text-white placeholder-gray-400 focus:border-purple-400 focus:ring-2
                         focus:ring-purple-400/20 transition-all duration-200"
            />
            <NeonButton
              variant="primary"
              onClick={handleCreateUser}
              disabled={creatingUser || !newUserName.trim() || !newUserEmail.trim()}
              className="w-full"
            >
              {creatingUser ? 'Creating User...' : 'Create User'}
            </NeonButton>
          </div>
        )}

        <NeonButton
          variant="primary"
          onClick={handleProceed}
          disabled={!selectedUserId}
          className="w-full"
        >
          Proceed to Dashboard
        </NeonButton>
      </NeonCard>
    </div>
  );
};

export default UserSelection;
