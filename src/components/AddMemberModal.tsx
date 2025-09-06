import React, { useState, useEffect } from 'react';
import { X, Search, UserPlus } from 'lucide-react';
import NeonButton from './NeonButton';
import NeonCard from './NeonCard';
import LoadingSpinner from './LoadingSpinner';
import { apiService } from '../services/api';
import { User } from '../types';

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: number;
  existingMembers: User[];
  onMemberAdded: () => void;
}

const AddMemberModal: React.FC<AddMemberModalProps> = ({
  isOpen,
  onClose,
  groupId,
  existingMembers,
  onMemberAdded,
}) => {
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const fetchUsers = async () => {
        setLoadingUsers(true);
        setError('');
        try {
          const allUsers = await apiService.searchUsers(); // Call without a query to get all users
          const currentUserId = apiService.getCurrentUserId();
          const filteredUsers = allUsers.filter(
            (user: User) =>
              !existingMembers.some((member) => member.id === user.id) &&
              user.id !== currentUserId
          );
          setAvailableUsers(filteredUsers);
          if (filteredUsers.length > 0) {
            setSelectedUserId(filteredUsers[0].id); // Select the first user by default
          } else {
            setSelectedUserId(null);
          }
        } catch (err) {
          console.error('Failed to fetch users:', err);
          setError('Failed to load available users. Please try again.');
        } finally {
          setLoadingUsers(false);
        }
      };
      fetchUsers();
    } else {
      setAvailableUsers([]);
      setSelectedUserId(null);
      setError('');
    }
  }, [isOpen, existingMembers]);

  const handleAddMember = async () => {
    if (selectedUserId === null) {
      setError('Please select a user to add.');
      return;
    }
    setAddingMember(true);
    setError('');
    try {
      await apiService.addMemberToGroup(groupId, selectedUserId);
      onMemberAdded();
      onClose();
    } catch (err) {
      console.error('Failed to add member:', err);
      setError('Failed to add member. Please try again.');
    } finally {
      setAddingMember(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <NeonCard glowColor="cyan" className="w-full max-w-lg relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
          <X size={24} />
        </button>
        <h2 className="text-2xl font-bold text-white mb-6 text-center">Add Members to Group</h2>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        {loadingUsers ? (
          <div className="flex justify-center items-center py-8">
            <LoadingSpinner />
          </div>
        ) : availableUsers.length === 0 ? (
          <p className="text-gray-400 text-center mt-4">No new users available to add.</p>
        ) : (
          <div className="space-y-4">
            <select
              value={selectedUserId || ''}
              onChange={(e) => setSelectedUserId(parseInt(e.target.value))}
              className="w-full px-4 py-2 bg-gray-800/50 border border-gray-600 rounded-lg text-white focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition-all duration-200"
            >
              {availableUsers.map((user) => (
                <option key={user.id} value={user.id} className="bg-gray-900 text-white">
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
            <NeonButton
              variant="primary"
              onClick={handleAddMember}
              disabled={addingMember || selectedUserId === null}
              className="w-full"
            >
              <UserPlus size={16} className="mr-2" />
              {addingMember ? 'Adding...' : 'Add Selected Member'}
            </NeonButton>
          </div>
        )}
      </NeonCard>
    </div>
  );
};

export default AddMemberModal;
