import React, { useState } from 'react';
import { MoreVertical } from 'lucide-react';
import type { Role } from '../../types/group-admin/group-admin';
import type { GroupMember } from '../../types/user/types';

interface MemberCardProps {
  member: GroupMember;
  isSelected: boolean;
  onSelect: (id: number) => void;
  onChangeRole: (id: number, role: Role) => void;
  onRemove: (id: number) => void;
}

const MemberCard: React.FC<MemberCardProps> = ({
  member,
  isSelected,
  onSelect,
  onChangeRole,
  onRemove
}) => {
  const [showMenu, setShowMenu] = useState(false);

const getRoleColor = (role: Role) => {
  switch (role) {
    case 'ADMIN': return 'bg-yellow-100 text-yellow-700';
    case 'MEMBER': return 'bg-blue-100 text-blue-700';
  }
};

  // Convert backend role to frontend role
  const frontendRole: Role = member.role === 'admin' ? 'ADMIN' : 'MEMBER';
  const displayName = member.name || `User ${member.user_id}`;
  const displayEmail = member.email || `user${member.user_id}@example.com`;
  const avatar = displayName.charAt(0).toUpperCase();

  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(member.id)}
          className="w-4 h-4 text-indigo-500 rounded"
        />
        <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
          {avatar}
        </div>
        <div>
          <div className="font-semibold text-gray-900">{displayName}</div>
          <div className="text-sm text-gray-500">{displayEmail}</div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(frontendRole)}`}>
          {frontendRole}
        </span>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-gray-600" />
          </button>
          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
<button
                onClick={() => onChangeRole(member.id, 'ADMIN')}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 text-sm"
              >
                Make Admin
              </button>
              <button
                onClick={() => onChangeRole(member.id, 'MEMBER')}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 text-sm"
              >
                Make Member
              </button>
              <hr className="my-1" />
              <button
                onClick={() => onRemove(member.id)}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 text-sm text-red-600"
              >
                Remove Member
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemberCard;