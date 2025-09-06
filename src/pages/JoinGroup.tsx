import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import NeonCard from '../components/NeonCard';
import NeonButton from '../components/NeonButton';
import { Users } from 'lucide-react';

const JoinGroup: React.FC = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [groupName, setGroupName] = useState('');

  useEffect(() => {
    const joinGroup = async () => {
      if (!groupId) {
        setError('Invalid group link.');
        setLoading(false);
        return;
      }

      const currentUserId = apiService.getCurrentUserId();
      if (currentUserId === null) {
        // In a real app, this would redirect to login/user selection
        setError('Please select a user to join the group.');
        setLoading(false);
        // Optionally, redirect to user selection page
        // navigate('/'); 
        return;
      }

      try {
        setLoading(true);
        setError('');

        const groupData = await apiService.getGroup(parseInt(groupId));
        setGroupName(groupData.name);

        // Check if user is already a member
        const isMember = groupData.members.some((member: { id: number; }) => member.id === currentUserId);
        if (isMember) {
          setError('You are already a member of this group!');
          setTimeout(() => navigate(`/groups/${groupId}`), 2000);
          return;
        }

        await apiService.addMemberToGroup(parseInt(groupId), currentUserId);
        alert(`Successfully joined ${groupData.name}!`);
        navigate(`/groups/${groupId}`);
      } catch (err) {
        console.error('Failed to join group:', err);
        setError('Failed to join group. Please ensure the link is valid and try again.');
      } finally {
        setLoading(false);
      }
    };

    joinGroup();
  }, [groupId, navigate]);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-md mx-auto text-center">
      <NeonCard glowColor="cyan">
        <Users className="h-16 w-16 text-cyan-400 mx-auto mb-4" />
        <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent mb-4">
          Join Group
        </h1>
        {groupName && <p className="text-gray-300 mb-4">Attempting to join: <span className="font-semibold">{groupName}</span></p>}
        {error ? (
          <>
            <div className="bg-red-500/20 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm mb-4">
              {error}
            </div>
            <NeonButton variant="primary" onClick={() => navigate('/')}>
              Go to Dashboard
            </NeonButton>
          </>
        ) : (
          <p className="text-gray-400">Joining group...</p>
        )}
      </NeonCard>
    </div>
  );
};

export default JoinGroup;
