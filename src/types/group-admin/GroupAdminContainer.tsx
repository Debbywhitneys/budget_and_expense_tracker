import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import type { Role, Permissions as PermissionsType } from './group-admin';
import GroupAdminDashboardLayout from '../../layouts/GroupAdminDashboardLayout';
import Dashboard from '../../pages/group-admin/Dashboard';
import Members from '../../pages/group-admin/Members';
import Permissions from '../../pages/group-admin/Permissions';
import Settings from '../../pages/group-admin/Settings';
import Groups from '../../pages/group-admin/Groups';
import Accounts from '../../pages/group-admin/Accounts';
import Transactions from '../../pages/group-admin/Transactions';
import Budgets from '../../pages/group-admin/Budgets';
import Reports from '../../pages/group-admin/Reports';
import Activity from '../../pages/group-admin/Activity';
import InviteModal from '../../components/group-admin/InviteModal';
import AdminGuard from '../../components/group-admin/AdminGuard';
import { useGroupAdminStatus } from '../../hooks/useGroupAdminStatus';

const GroupAdminContainer: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);
  const { isGroupAdmin, isLoading: isAdminStatusLoading } = useGroupAdminStatus();
  
  // Extract groupId from URL params for specific group routes
  const pathParts = location.pathname.split('/');
  const isSpecificGroupRoute = pathParts.includes('groups') && pathParts.includes('admin');
  const urlGroupId = isSpecificGroupRoute ? parseInt(pathParts[2]) : null;
  
  // Current group ID - use URL param for specific routes, undefined for general dashboard
  const currentGroupId = urlGroupId || undefined;
  
  // Check access permissions
  const hasGeneralAdminAccess = isGroupAdmin && !isSpecificGroupRoute;
  const needsSpecificGroupCheck = isSpecificGroupRoute && currentGroupId && user?.user_id;
  
  // Get current page from URL
  const getCurrentPage = (): string => {
    const path = location.pathname;
    if (path === '/group-admin' || path === '/group-admin/') return 'dashboard';
    if (isSpecificGroupRoute) return 'dashboard'; // All group-specific routes show dashboard initially
    const page = path.split('/').pop() || 'dashboard';
    return page;
  };

  const [currentPage, setCurrentPage] = useState<string>(getCurrentPage());
  const [showInviteModal, setShowInviteModal] = useState(false);


const [permissions, setPermissions] = useState<PermissionsType>({
  canViewTransactions: { ADMIN: true, MEMBER: true },
  canAddTransactions: { ADMIN: true, MEMBER: false },
  canEditBudgets: { ADMIN: true, MEMBER: false },
  canInviteMembers: { ADMIN: true, MEMBER: false },
  canManagePermissions: { ADMIN: true, MEMBER: false },
});

  // Event handlers
  const handlePageChange = (page: string) => {
    setCurrentPage(page);
    const route = page === 'dashboard' ? '/group-admin' : `/group-admin/${page}`;
    navigate(route);
  };

  const handleShowInviteModal = () => {
    setShowInviteModal(true);
  };

  const handleCloseInviteModal = () => {
    setShowInviteModal(false);
  };

  const handleInviteMember = (email: string, role: Role, message: string) => {
    // TODO: Implement API call to invite member
    console.log('Inviting member:', { email, role, message });
    setShowInviteModal(false);
  };


  const handleTogglePermission = (permission: keyof PermissionsType, role: Role) => {
    setPermissions(prev => ({
      ...prev,
      [permission]: {
        ...prev[permission],
        [role]: !prev[permission][role]
      }
    }));
  };

  const handleDeleteGroup = () => {
    // TODO: Implement API call to delete group
    if (confirm('Are you sure you want to delete this group? This action cannot be undone.')) {
      console.log('Deleting group...');
      // Navigate away or show confirmation
    }
  };

  // Render current page with groupId prop and AdminGuard when needed
  const renderCurrentPage = () => {
    // For general admin dashboard, allow access if user has any admin groups
    if (!isSpecificGroupRoute && !hasGeneralAdminAccess) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center max-w-md">
            <h3 className="text-lg font-semibold text-amber-800 mb-2">Admin Access Required</h3>
            <p className="text-amber-700 mb-4">
              You need administrator privileges to access this area.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-700"
            >
              Go Back
            </button>
          </div>
        </div>
      );
    }

    const dashboardComponent = (
      <Dashboard
        onPageChange={handlePageChange}
        onShowInviteModal={handleShowInviteModal}
        groupId={currentGroupId}
      />
    );

    const membersComponent = (
      <Members
        groupId={currentGroupId}
        onShowInviteModal={handleShowInviteModal}
      />
    );

    const accountsComponent = <Accounts groupId={currentGroupId} />;
    const transactionsComponent = <Transactions groupId={currentGroupId} />;
    const budgetsComponent = <Budgets groupId={currentGroupId} />;
    const reportsComponent = <Reports groupId={currentGroupId} />;

    // For specific group routes, wrap with AdminGuard
    if (isSpecificGroupRoute && currentGroupId && user?.user_id) {
      return (
        <AdminGuard groupId={currentGroupId} userId={user.user_id}>
          {currentPage === 'dashboard' && dashboardComponent}
          {currentPage === 'members' && membersComponent}
          {currentPage === 'accounts' && accountsComponent}
          {currentPage === 'transactions' && transactionsComponent}
          {currentPage === 'budgets' && budgetsComponent}
          {currentPage === 'reports' && reportsComponent}
          {currentPage === 'permissions' && (
            <Permissions
              permissions={permissions}
              onTogglePermission={handleTogglePermission}
            />
          )}
          {currentPage === 'settings' && (
            <Settings
              onDeleteGroup={handleDeleteGroup}
            />
          )}
          {currentPage === 'groups' && <Groups />}
          {currentPage === 'activity' && <Activity />}
          {(!currentPage || currentPage === 'dashboard') && dashboardComponent}
        </AdminGuard>
      );
    }

    // For general admin dashboard, render without AdminGuard
    switch (currentPage) {
      case 'dashboard':
        return dashboardComponent;
      case 'members':
        return membersComponent;
      case 'permissions':
        return (
          <Permissions
            permissions={permissions}
            onTogglePermission={handleTogglePermission}
          />
        );
      case 'settings':
        return (
          <Settings
            onDeleteGroup={handleDeleteGroup}
          />
        );
      case 'groups':
        return <Groups />;
      case 'accounts':
        return accountsComponent;
      case 'transactions':
        return transactionsComponent;
      case 'budgets':
        return budgetsComponent;
      case 'reports':
        return reportsComponent;
      case 'activity':
        return <Activity />;
      default:
        return dashboardComponent;
    }
  };

  return (
    <>
      <GroupAdminDashboardLayout>
        {renderCurrentPage()}
      </GroupAdminDashboardLayout>
      
      <InviteModal
        isOpen={showInviteModal}
        onClose={handleCloseInviteModal}
        onInvite={handleInviteMember}
      />
    </>
  );
};

export default GroupAdminContainer;