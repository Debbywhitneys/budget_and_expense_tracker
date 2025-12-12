import React, { useState } from 'react';
import { MoreVertical, UserPlus, Crown, Shield, Eye } from 'lucide-react';
import type { Member, Role } from '../../types/group-admin/group-admin';

// Types for flexible member card configuration
export interface MemberActionConfig {
  key: string;
  label: string;
  icon: React.ReactNode;
  onClick: (member: Member) => void | Promise<void>;
  show?: (member: Member) => boolean;
  disabled?: (member: Member) => boolean;
  variant?: 'default' | 'danger' | 'warning';
}

export interface MemberCardConfig {
  showActions?: boolean;
  showStatus?: boolean;
  showRole?: boolean;
  showAvatar?: boolean;
  actions?: MemberActionConfig[];
  onMemberSelect?: (memberId: string, selected: boolean) => void;
  onRoleChange?: (memberId: string, role: Role) => void;
  onMemberRemove?: (memberId: string) => void;
  className?: string;
  variant?: 'default' | 'compact' | 'detailed';
}

interface MembersCardEnhancedProps {
  member: Member;
  isSelected: boolean;
  config?: MemberCardConfig;
}

const DEFAULT_ACTIONS: MemberActionConfig[] = [
  {
    key: 'view',
    label: 'View Profile',
    icon: <Eye className="w-4 h-4" />,
    onClick: (member) => console.log('View member:', member.id)
  },
  {
    key: 'make-admin',
    label: 'Make Admin',
    icon: <Crown className="w-4 h-4" />,
    onClick: (member) => console.log('Make admin:', member.id),
    show: (member) => member.role !== 'ADMIN'
  },
  {
    key: 'make-member',
    label: 'Make Member',
    icon: <Shield className="w-4 h-4" />,
    onClick: (member) => console.log('Make member:', member.id),
    show: (member) => member.role === 'ADMIN'
  },
  {
    key: 'invite',
    label: 'Invite Others',
    icon: <UserPlus className="w-4 h-4" />,
    onClick: (member) => console.log('Invite from:', member.id),
    show: (member) => member.role === 'ADMIN'
  }
];

const getRoleIcon = (role: Role) => {
  switch (role) {
    case 'ADMIN': return <Crown className="w-4 h-4" />;
    case 'MEMBER': return <Shield className="w-4 h-4" />;
    default: return <Shield className="w-4 h-4" />;
  }
};

const getRoleColor = (role: Role) => {
  switch (role) {
    case 'ADMIN': return 'bg-yellow-100 text-yellow-700';
    case 'MEMBER': return 'bg-blue-100 text-blue-700';
    default: return 'bg-blue-100 text-blue-700';
  }
};

const getVariantClass = (variant: 'default' | 'compact' | 'detailed') => {
  switch (variant) {
    case 'compact': return 'py-2 px-3';
    case 'detailed': return 'py-6 px-6';
    default: return 'py-4 px-4';
  }
};

const MembersCardEnhanced: React.FC<MembersCardEnhancedProps> = ({
  member,
  isSelected,
  config = {}
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const {
    showActions = true,
    showStatus = true,
    showRole = true,
    showAvatar = true,
    actions = DEFAULT_ACTIONS,
    onMemberSelect,
    onRoleChange,
    onMemberRemove,
    className = '',
    variant = 'default'
  } = config;

  const handleSelect = () => {
    onMemberSelect?.(member.id, !isSelected);
  };

  const handleRoleChange = (newRole: Role) => {
    onRoleChange?.(member.id, newRole);
    setShowMenu(false);
  };

  const handleRemove = () => {
    if (window.confirm(`Are you sure you want to remove ${member.name}?`)) {
      onMemberRemove?.(member.id);
      setShowMenu(false);
    }
  };

  const visibleActions = actions.filter(action => {
    return !action.show || action.show(member);
  });

  const containerClasses = `
    flex items-center justify-between border-b border-gray-100 last:border-0 transition-colors
    hover:bg-gray-50 ${getVariantClass(variant)} ${className}
  `;

  return (
    <div className={containerClasses}>
      <div className="flex items-center gap-4">
        {/* Selection Checkbox */}
        {onMemberSelect && (
          <input
            type="checkbox"
            checked={isSelected}
            onChange={handleSelect}
            className="w-4 h-4 text-indigo-500 rounded"
          />
        )}

        {/* Avatar */}
        {showAvatar && (
          <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
            {member.avatar}
          </div>
        )}

        {/* Member Info */}
        <div className="flex-1">
          <div className="font-semibold text-gray-900">{member.name}</div>
          <div className="text-sm text-gray-500">{member.email}</div>
        </div>
      </div>

      {/* Role and Status */}
      <div className="flex items-center gap-4">
        {/* Role Badge */}
        {showRole && (
          <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getRoleColor(member.role)}`}>
            {getRoleIcon(member.role)}
            {member.role}
          </span>
        )}

        {/* Status Indicator */}
        {showStatus && (
          <div className={`w-2 h-2 rounded-full ${member.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
        )}

        {/* Actions Menu */}
        {showActions && (visibleActions.length > 0 || onMemberRemove) && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <MoreVertical className="w-4 h-4 text-gray-600" />
            </button>
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                {/* Dynamic Actions */}
                {visibleActions.map((action) => (
                  <button
                    key={action.key}
                    onClick={() => {
                      action.onClick(member);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-gray-50 text-sm flex items-center gap-2"
                  >
                    {action.icon}
                    {action.label}
                  </button>
                ))}

{/* Role Change Actions */}
                {onRoleChange && (
                  <>
                    <hr className="my-1" />
                    <button
                      onClick={() => handleRoleChange('ADMIN')}
                      disabled={member.role === 'ADMIN'}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 text-sm text-gray-700 disabled:opacity-50"
                    >
                      Make Admin
                    </button>
                    <button
                      onClick={() => handleRoleChange('MEMBER')}
                      disabled={member.role === 'MEMBER'}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 text-sm text-gray-700 disabled:opacity-50"
                    >
                      Make Member
                    </button>
                  </>
                )}

                {/* Remove Member */}
                {onMemberRemove && (
                  <>
                    <hr className="my-1" />
                    <button
                      onClick={handleRemove}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 text-sm text-red-600"
                    >
                      Remove Member
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MembersCardEnhanced;