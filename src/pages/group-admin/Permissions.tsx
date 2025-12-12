import React from 'react';
import AdminGuard from '../../components/group-admin/AdminGuard';
import type { Permissions as PermissionsType, Role } from '../../types/group-admin/group-admin';

interface PermissionsProps {
  permissions: PermissionsType;
  onTogglePermission: (permission: keyof PermissionsType, role: Role) => void;
  groupId?: number;
}

const PermissionsContent: React.FC<PermissionsProps> = ({ permissions, onTogglePermission }) => {
  const permissionLabels: Record<keyof PermissionsType, string> = {
    canViewTransactions: 'View Transactions',
    canAddTransactions: 'Add Transactions',
    canEditBudgets: 'Edit Budgets',
    canInviteMembers: 'Invite Members',
    canManagePermissions: 'Manage Permissions'
  };

const roles: Role[] = ['ADMIN', 'MEMBER']; // Removed VIEWER - backend only supports admin/member

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Permissions</h1>
        <p className="text-gray-500">Manage what each role can do in your group</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-4 px-2 font-semibold text-gray-900">Permission</th>
                  {roles.map((role) => (
                    <th key={role} className="text-center py-4 px-2 font-semibold text-gray-900">
                      {role}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(permissionLabels).map(([permission, label]) => (
                  <tr key={permission} className="border-b border-gray-100">
                    <td className="py-4 px-2 font-medium text-gray-900">{label}</td>
                    {roles.map((role) => (
                      <td key={role} className="py-4 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={permissions[permission as keyof PermissionsType][role]}
                          onChange={() => onTogglePermission(permission as keyof PermissionsType, role)}
                          className="w-5 h-5 text-indigo-500 rounded focus:ring-indigo-500"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const Permissions: React.FC<PermissionsProps> = (props) => {
  // Get current user ID (you may need to adjust this based on your auth setup)
  const currentUserId = 1;

  return (
    <AdminGuard 
      groupId={props.groupId || 1} 
      userId={currentUserId}
      showLoading={true}
    >
      <PermissionsContent {...props} />
    </AdminGuard>
  );
};

export default Permissions;