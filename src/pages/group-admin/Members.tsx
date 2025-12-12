import React, { useState } from 'react';
import { UserPlus, Loader2, AlertCircle } from 'lucide-react';
import type { Role } from '../../types/group-admin/group-admin';
import MembersCard from '../../components/group-admin/MembersCard';
import AdminGuard from '../../components/group-admin/AdminGuard';
import { 
  useGetGroupMembersQuery, 
  useUpdateMemberRoleMutation, 
  useRemoveGroupMemberMutation
} from '../../features/GroupMembers/GroupMembersApi';

interface MembersProps {
  groupId?: number;
  onShowInviteModal: () => void;
}

const Members: React.FC<MembersProps> = ({ groupId = 1, onShowInviteModal }) => {
  // Get current user ID from auth state (you may need to adjust this based on your auth setup)
  const currentUserId = 1; // TODO: Get from auth state

  // Missing state variables - add them back
  const [selectedMembers, setSelectedMembers] = useState<Set<number>>(new Set());
  const [actionLoading, setActionLoading] = useState<number | 'bulk' | null>(null);

  // RTK Query hooks
  const { 
    data: members = [], 
    isLoading: membersLoading, 
    error: membersError,
    refetch: refetchMembers 
  } = useGetGroupMembersQuery(groupId);

  const [updateMemberRole] = useUpdateMemberRoleMutation();
  const [removeMember] = useRemoveGroupMemberMutation();

  // Handle member selection
  const handleSelectMember = (id: number) => {
    setSelectedMembers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Handle role change
  const handleChangeRole = async (id: number, role: Role) => {
    if (!window.confirm(`Change member role to ${role}?`)) return;
    
    setActionLoading(id);
    try {
      await updateMemberRole({ 
        groupId, 
        memberId: id, 
        role: role.toLowerCase() as 'admin' | 'member' 
      }).unwrap();
      refetchMembers();
    } catch (err) {
      console.error('Failed to update member role:', err);
      alert('Failed to update member role. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  // Handle member removal
  const handleRemoveMember = async (id: number) => {
    const member = members.find(m => m.id === id);
    if (!member) return;
    
    if (!window.confirm(`Remove ${member.user_id} from the group?`)) return;
    
    setActionLoading(id);
    try {
      await removeMember({ 
        groupId, 
        memberId: id 
      }).unwrap();
      refetchMembers();
      setSelectedMembers(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    } catch (err) {
      console.error('Failed to remove member:', err);
      alert('Failed to remove member. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  // Bulk actions
  const handleBulkAction = async (action: 'promote' | 'demote' | 'remove') => {
    const selectedArray = Array.from(selectedMembers);
    if (selectedArray.length === 0) return;

    let confirmMessage = '';
    switch (action) {
      case 'promote':
        confirmMessage = `Promote ${selectedArray.length} members to admin?`;
        break;
      case 'demote':
        confirmMessage = `Demote ${selectedArray.length} members to member?`;
        break;
      case 'remove':
        confirmMessage = `Remove ${selectedArray.length} members from the group?`;
        break;
    }

    if (!window.confirm(confirmMessage)) return;

    try {
      const promises = selectedArray.map(async (memberId) => {
        switch (action) {
          case 'promote':
          case 'demote':
            return updateMemberRole({ 
              groupId, 
              memberId, 
              role: action === 'promote' ? 'admin' : 'member' 
            });
          case 'remove':
            return removeMember({ groupId, memberId });
        }
      });

      await Promise.all(promises);
      refetchMembers();
      setSelectedMembers(new Set());
    } catch (err) {
      console.error('Bulk action failed:', err);
      alert('Some operations failed. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  // Error display component
  const ErrorDisplay: React.FC<{ message: string }> = ({ message }) => (
    <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
      <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Members</h3>
      <p className="text-red-700 mb-4">{message}</p>
      <button 
        onClick={() => refetchMembers()}
        className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
      >
        Retry
      </button>
    </div>
  );

  // Protected component content
  const MembersContent = () => (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Members</h1>
          <p className="text-gray-500">
            Manage group members and their roles
            {members.length > 0 && (
              <span className="ml-2 text-sm">
                • {members.length} total • {members.filter(m => m.role === 'admin').length} admins • {members.filter(m => m.role === 'member').length} members
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Bulk actions */}
          {selectedMembers.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                {selectedMembers.size} selected
              </span>
              <button
                onClick={() => handleBulkAction('promote')}
                disabled={actionLoading === 'bulk'}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 disabled:opacity-50"
              >
                Promote to Admin
              </button>
              <button
                onClick={() => handleBulkAction('demote')}
                disabled={actionLoading === 'bulk'}
                className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium hover:bg-yellow-200 disabled:opacity-50"
              >
                Demote to Member
              </button>
              <button
                onClick={() => handleBulkAction('remove')}
                disabled={actionLoading === 'bulk'}
                className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          )}
          <button
            onClick={onShowInviteModal}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Invite Members
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6">
          {membersLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <span className="ml-3 text-gray-600">Loading members...</span>
            </div>
          ) : membersError ? (
            <ErrorDisplay message="Failed to load members. Please try again." />
          ) : (
            <>
              {/* Select all checkbox */}
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <input
                  type="checkbox"
                  checked={selectedMembers.size === members.length && members.length > 0}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedMembers(new Set(members.map(m => m.id)));
                    } else {
                      setSelectedMembers(new Set());
                    }
                  }}
                  className="w-4 h-4 text-indigo-500 rounded"
                />
                <span className="text-sm text-gray-600">
                  Select all members ({members.length})
                </span>
              </div>

              {/* Members list */}
              <div className="space-y-1">
                {members.map((member) => (
                  <div key={member.id} className="relative">
                    {actionLoading === member.id && (
                      <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
                        <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                      </div>
                    )}
                    <MembersCard
                      member={member}
                      isSelected={selectedMembers.has(member.id)}
                      onSelect={handleSelectMember}
                      onChangeRole={handleChangeRole}
                      onRemove={handleRemoveMember}
                    />
                  </div>
                ))}
                {members.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <UserPlus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No Members Found</h3>
                    <p className="text-gray-600 mb-6">
                      Start building your group by inviting members.
                    </p>
                    <button 
                      onClick={onShowInviteModal}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
                    >
                      <UserPlus className="w-5 h-5" />
                      Invite First Member
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <AdminGuard groupId={groupId} userId={currentUserId}>
      <MembersContent />
    </AdminGuard>
  );
};

export default Members;