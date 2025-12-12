import { useState } from 'react';
import {
  Users,
  Shield,
  User,
  Search,
  Plus,
  MoreHorizontal,
  LogOut,
  ExternalLink,
  ChevronRight,
  DollarSign,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import { Link, useNavigate } from 'react-router-dom';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { toast } from 'sonner';
import {
  useGetUserGroupsQuery,
  useCreateGroupMutation,
  useDeleteGroupMutation,
  useLeaveGroupMutation
} from '../../features/Groups/GroupsApi';

// Types based on your actual backend DTOs
interface Group {
  id: number;
  name: string;
  description?: string;
  color: string;
  user_id: number;
  created_at: string;
  updated_at: string;
  // Computed fields
  member_count: number;
  total_expenses: number;
  role: 'admin' | 'member';
}

interface GroupWithRole extends Group {
  role: 'admin' | 'member';
  memberCount: number;
  totalBalance: number;
}

function MyGroupsPage() {
  const navigate = useNavigate();
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<GroupWithRole | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'ALL' | 'ADMIN' | 'MEMBER'>('ALL');
  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    color: '#6366f1', // Default indigo color
    groupType: 'others' as const // Add required field with default
  });

  // Helper function to extract error message
  const getErrorMessage = (error: unknown): string => {
    if (error && typeof error === 'object' && 'data' in error) {
      const fetchError = error as { data?: { message?: string } };
      return fetchError.data?.message || 'An unexpected error occurred';
    }
    return 'Please try again';
  };

  // Fetch user's groups using GET /groups/user/{userId}
  // Only run query when we have a valid user_id
  const userId = currentUser?.user_id;
  const { 
    data: userGroups, 
    isLoading: isGroupsLoading, 
    error: groupsError,
    refetch: refetchGroups 
  } = useGetUserGroupsQuery(userId, {
    skip: !userId,
    // Add retry configuration for better error handling
    retry: (failureCount: number, error: any) => {
      // Don't retry on 401/403 (auth errors)
      if (error && typeof error === 'object' && 'status' in error) {
        const fetchError = error as FetchBaseQueryError;
        return fetchError.status !== 401 && fetchError.status !== 403;
      }
      // Retry up to 2 times for other errors
      return failureCount < 2;
    },
    // Add stale time to prevent unnecessary refetches
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Mutations using your existing endpoints
  const [createGroup, { isLoading: isCreatingGroup }] = useCreateGroupMutation();
  const [deleteGroup, { isLoading: isDeletingGroup }] = useDeleteGroupMutation();
  const [leaveGroup, { isLoading: isLeavingGroup }] = useLeaveGroupMutation();

  // Filter groups
  const filteredGroups = userGroups?.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         group.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'ALL' || (group.role && group.role.toUpperCase() === filterRole);
    return matchesSearch && matchesRole;
  }) || [];

  // Calculate stats from real data
  const stats = [
    {
      label: 'Total Groups',
      value: userGroups?.length || 0,
      icon: <Users className="w-5 h-5 text-indigo-600" />,
      description: 'Groups you participate in'
    },
    {
      label: 'As Admin',
      value: userGroups?.filter(g => g.role === 'admin').length || 0,
      icon: <Shield className="w-5 h-5 text-purple-600" />,
      description: 'Groups you manage'
    },
    {
      label: 'As Member',
      value: userGroups?.filter(g => g.role === 'member').length || 0,
      icon: <User className="w-5 h-5 text-emerald-600" />,
      description: 'Groups you participate in'
    },
    {
      label: 'Total Balance',
      value: `${userGroups?.reduce((sum, group) => sum + (group.total_expenses || 0), 0).toLocaleString() || '0'}`,
      icon: <DollarSign className="w-5 h-5 text-amber-600" />,
      description: 'Across all groups'
    }
  ];

  // Handle create group using POST /groups
  const handleCreateGroup = async () => {
    if (!createForm.name.trim()) {
      alert('Group name is required');
      return;
    }

    try {
      // Backend automatically assigns creator as admin
      const createdGroup = await createGroup({
        name: createForm.name,
        description: createForm.description,
        groupType: createForm.groupType
      }).unwrap();
      
      setShowCreateModal(false);
      setCreateForm({
        name: '',
        description: '',
        color: '#6366f1',
        groupType: 'others' as const
      });
      
      // Show success message and redirect to group admin dashboard
      toast.success('Group created successfully! Redirecting to admin dashboard...', {
        duration: 2000,
      });
      
      // Small delay to allow toast to show before redirect
      setTimeout(() => {
        navigate(`/group-admin/groups/${createdGroup.id}`, { replace: true });
      }, 1500);
      
      refetchGroups();
    } catch (error) {
      console.error('Failed to create group:', error);
      const errorMessage = getErrorMessage(error);
      alert(`Failed to create group: ${errorMessage}`);
    }
  };

  // Handle leave group using DELETE /groups/{groupId}/leave
  const handleLeaveGroup = async (groupId: string, groupName: string) => {
    if (!window.confirm(`Are you sure you want to leave "${groupName}"?`)) {
      return;
    }

    try {
      await leaveGroup(parseInt(groupId)).unwrap();
      refetchGroups();
    } catch (error) {
      console.error('Failed to leave group:', error);
      const errorMessage = getErrorMessage(error);
      alert(`Failed to leave group: ${errorMessage}`);
    }
  };

  // Handle delete group using DELETE /groups/{id}
  const handleDeleteGroup = async (groupId: string, groupName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${groupName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteGroup(parseInt(groupId)).unwrap();
      refetchGroups();
    } catch (error) {
      console.error('Failed to delete group:', error);
      const errorMessage = getErrorMessage(error);
      alert(`Failed to delete group: ${errorMessage}`);
    }
  };

  // Loading state
  if (isGroupsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="h-10 bg-gray-200 rounded w-64 mb-6 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-96 mb-8 animate-pulse"></div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="h-4 bg-gray-200 rounded w-32 mb-4 animate-pulse"></div>
                <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (groupsError) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Groups</h2>
          <p className="text-gray-600 mb-6">There was an error loading your groups data.</p>
          <button 
            onClick={() => refetchGroups()}
            className="flex items-center space-x-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry Loading</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">My Groups</h1>
              <p className="text-gray-500 mt-1">Collaborate and manage shared finances</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search groups..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm w-full md:w-64"
                />
              </div>
              <button 
                onClick={() => setShowCreateModal(true)}
                className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition"
              >
                <Plus className="w-4 h-4" />
                <span>New Group</span>
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <button
              onClick={() => setFilterRole('ALL')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filterRole === 'ALL'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              All Groups
            </button>
            <button
              onClick={() => setFilterRole('ADMIN')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filterRole === 'ADMIN'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4" />
                <span>Admin</span>
              </div>
            </button>
            <button
              onClick={() => setFilterRole('MEMBER')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filterRole === 'MEMBER'
                  ? 'bg-emerald-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>Member</span>
              </div>
            </button>
            <div className="ml-auto text-sm text-gray-500">
              {filteredGroups.length} of {userGroups?.length || 0} groups
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-sm transition">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">{stat.label}</span>
                {stat.icon}
              </div>
              <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <p className="text-xs text-gray-500">{stat.description}</p>
            </div>
          ))}
        </div>

        {/* Your Groups Section */}
        <div className="mb-12">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Your Groups</h2>
          
          {filteredGroups.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Groups Found</h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                {searchQuery 
                  ? 'No groups match your search.'
                  : filterRole !== 'ALL'
                  ? `You don't have any groups where you're a ${filterRole.toLowerCase()}.`
                  : 'You are not a member of any groups yet.'
                }
              </p>
              {!searchQuery && filterRole === 'ALL' && (
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                  Create Your First Group
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGroups.map((group) => (
                <div key={group.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold ${
                        group.role === 'admin' ? 'bg-purple-600' : 'bg-emerald-600'
                      }`}>
                        {group.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-gray-900">{group.name}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-full ${
                            group.role === 'admin'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {group.role?.toUpperCase()}
                          </span>
                          <span className="text-xs text-gray-500">
                            {group.member_count || 0} {group.member_count === 1 ? 'member' : 'members'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="relative">
                      <button
                        onClick={() => {
                          if (selectedGroup?.id === group.id) {
                            setSelectedGroup(null);
                          } else {
                            const updatedGroup: GroupWithRole = {
                              ...group,
                              role: group.role,
                              memberCount: group.member_count,
                              totalBalance: group.total_expenses,
                              color: group.color || '#6366f1',
                            };
                            setSelectedGroup(updatedGroup);
                          }
                        }}
                        className="text-gray-400 hover:text-gray-600 p-1"
                      >
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                      
                      {/* Dropdown Menu */}
                      {selectedGroup?.id === group.id && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                          <Link
                            to={`/groups/${group.id.toString()}`}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                            onClick={() => setSelectedGroup(null)}
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span>View Group</span>
                          </Link>
                          {group.role === 'admin' && (
                            <Link
                              to={`/group-admin/groups/${group.id.toString()}`}
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2 border-t border-gray-200"
                              onClick={() => setSelectedGroup(null)}
                            >
                              <Shield className="w-4 h-4" />
                              <span>Admin Dashboard</span>
                            </Link>
                          )}
                          <button
                            onClick={() => {
                              handleLeaveGroup(group.id.toString(), group.name);
                              setSelectedGroup(null);
                            }}
                            disabled={isLeavingGroup}
                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2 border-t border-gray-200 disabled:opacity-50"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>{isLeavingGroup ? 'Leaving...' : 'Leave Group'}</span>
                          </button>
                          {group.role === 'admin' && (
                            <button
                              onClick={() => {
                                handleDeleteGroup(group.id.toString(), group.name);
                                setSelectedGroup(null);
                              }}
                              disabled={isDeletingGroup}
                              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2 border-t border-gray-200 disabled:opacity-50"
                            >
                              <AlertCircle className="w-4 h-4" />
                              <span>{isDeletingGroup ? 'Deleting...' : 'Delete Group'}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {group.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{group.description}</p>
                  )}

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Total Balance</p>
                      <p className="text-lg font-bold text-gray-900">
                        ${(group.total_expenses || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="text-xs text-gray-500">
                      Updated {new Date(group.updated_at || new Date()).toLocaleDateString()}
                    </div>
                    <Link 
                      to={`/groups/${group.id.toString()}`}
                      className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center space-x-1"
                    >
                      <span>Enter Group</span>
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}

              {/* Create New Group Card */}
              <div 
                onClick={() => setShowCreateModal(true)}
                className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-6 flex flex-col items-center justify-center hover:border-indigo-400 hover:bg-indigo-50 transition cursor-pointer min-h-[240px]"
              >
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                  <Plus className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-2">Create New Group</h3>
                <p className="text-sm text-gray-500 text-center">
                  Start a new shared finance group
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Create New Group</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Group Name *
                </label>
                <input
                  type="text"
                  value={createForm.name}
                  onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Family Budget, Trip 2024"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={createForm.description}
                  onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="What's this group for?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Group Type *
                </label>
                <select
                  value={createForm.groupType}
                  onChange={(e) => {
                    setCreateForm(prev => ({
                      ...prev,
                      groupType: e.target.value as any
                    }));
                  }}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  <option value="family">Family</option>
                  <option value="friends">Friends</option>
                  <option value="couples">Couples</option>
                  <option value="roommates">Roommates</option>
                  <option value="organizations">Organizations</option>
                  <option value="others">Others</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Group Color
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCreateForm({...createForm, color})}
                      className={`w-10 h-10 rounded-lg border-2 ${
                        createForm.color === color ? 'border-gray-900' : 'border-gray-200'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setCreateForm({
                    name: '',
                    description: '',
                    color: '#6366f1',
                    groupType: 'others' as const
                  });
                }}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateGroup}
                disabled={isCreatingGroup || !createForm.name.trim()}
                className="px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition disabled:opacity-50"
              >
                {isCreatingGroup ? 'Creating...' : 'Create Group'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyGroupsPage;
export { MyGroupsPage as MyGroups };