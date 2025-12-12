// ============== TYPE GUARDS ==============

import type { Group, GroupWithRole, GroupMember, Role } from '../types/group';
import type { Group as UserGroup, GroupWithRole as UserGroupWithRole } from '../types/user/types';

// Type guard for Group
export function isGroup(obj: unknown): obj is Group {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof (obj as Group).id === 'number' &&
    typeof (obj as Group).name === 'string' &&
    typeof (obj as Group).groupType === 'string' &&
    typeof (obj as Group).is_active === 'boolean' &&
    typeof (obj as Group).user_id === 'number' &&
    typeof (obj as Group).created_at === 'string' &&
    typeof (obj as Group).updated_at === 'string' &&
    ['couples', 'organizations', 'family', 'friends', 'roommates', 'others'].includes((obj as Group).groupType)
  );
}

// Type guard for GroupWithRole
export function isGroupWithRole(obj: unknown): obj is GroupWithRole {
  const group = obj as GroupWithRole;
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof group.id === 'number' &&
    typeof group.name === 'string' &&
    typeof group.groupType === 'string' &&
    typeof group.is_active === 'boolean' &&
    typeof group.user_id === 'number' &&
    typeof group.created_at === 'string' &&
    typeof group.updated_at === 'string' &&
    ['couples', 'organizations', 'family', 'friends', 'roommates', 'others'].includes(group.groupType) &&
    (group.role === undefined || ['admin', 'member'].includes(group.role)) &&
    (group.memberCount === undefined || typeof group.memberCount === 'number') &&
    (group.totalBalance === undefined || typeof group.totalBalance === 'number')
  );
}

// Type guard for User Group (legacy compatibility)
export function isUserGroup(obj: unknown): obj is UserGroup {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof (obj as UserGroup).id === 'number' &&
    typeof (obj as UserGroup).name === 'string' &&
    typeof (obj as UserGroup).groupType === 'string' &&
    typeof (obj as UserGroup).is_active === 'boolean' &&
    typeof (obj as UserGroup).user_id === 'number' &&
    typeof (obj as UserGroup).created_at === 'string' &&
    typeof (obj as UserGroup).updated_at === 'string'
  );
}

// Type guard for User GroupWithRole (legacy compatibility)
export function isUserGroupWithRole(obj: unknown): obj is UserGroupWithRole {
  const group = obj as UserGroupWithRole;
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof group.id === 'number' &&
    typeof group.name === 'string' &&
    typeof group.groupType === 'string' &&
    typeof group.is_active === 'boolean' &&
    typeof group.user_id === 'number' &&
    typeof group.created_at === 'string' &&
    typeof group.updated_at === 'string' &&
    (group.role === undefined || ['admin', 'member'].includes(group.role)) &&
    (group.memberCount === undefined || typeof group.memberCount === 'number') &&
    (group.totalBalance === undefined || typeof group.totalBalance === 'number')
  );
}

// Type guard for GroupMember
export function isGroupMember(obj: unknown): obj is GroupMember {
  const member = obj as GroupMember;
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof member.id === 'number' &&
    typeof member.group_id === 'number' &&
    typeof member.user_id === 'number' &&
    typeof member.role === 'string' &&
    typeof member.joined_at === 'string' &&
    typeof member.is_active === 'boolean' &&
    typeof member.created_at === 'string' &&
    typeof member.updated_at === 'string' &&
    ['admin', 'member'].includes(member.role)
  );
}

// Type guard for Role
export function isRole(obj: unknown): obj is Role {
  return typeof obj === 'string' && ['admin', 'member'].includes(obj);
}

// Transform functions to convert between different Group types

// Convert backend Group to GroupWithRole
export function toGroupWithRole(group: Group): GroupWithRole {
  return {
    ...group,
    role: group.your_role,
    memberCount: group.member_count,
    totalBalance: group.total_expenses,
  };
}

// Convert user Group to GroupWithRole (legacy compatibility)
export function toUserGroupWithRole(group: UserGroup): UserGroupWithRole {
  return {
    ...group,
    role: group.your_role,
    memberCount: group.member_count,
    totalBalance: group.total_expenses,
  };
}

// Validate group creation data
export function validateCreateGroup(data: unknown): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  const groupData = data as Partial<CreateGroup>;

  if (!groupData.name || typeof groupData.name !== 'string') {
    errors.push('Group name is required and must be a string');
  }

  if (groupData.name && groupData.name.trim().length === 0) {
    errors.push('Group name cannot be empty');
  }

  if (groupData.name && groupData.name.length > 100) {
    errors.push('Group name cannot exceed 100 characters');
  }

  if (groupData.description && typeof groupData.description !== 'string') {
    errors.push('Description must be a string');
  }

  if (groupData.description && groupData.description.length > 500) {
    errors.push('Description cannot exceed 500 characters');
  }

  if (groupData.groupType && !['couples', 'organizations', 'family', 'friends', 'roommates', 'others'].includes(groupData.groupType)) {
    errors.push('Invalid group type');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Validate group update data
export function validateUpdateGroup(data: unknown): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  const groupData = data as Partial<UpdateGroup>;

  if (groupData.name !== undefined) {
    if (typeof groupData.name !== 'string') {
      errors.push('Group name must be a string');
    } else if (groupData.name.trim().length === 0) {
      errors.push('Group name cannot be empty');
    } else if (groupData.name.length > 100) {
      errors.push('Group name cannot exceed 100 characters');
    }
  }

  if (groupData.description !== undefined && typeof groupData.description !== 'string') {
    errors.push('Description must be a string');
  }

  if (groupData.description && groupData.description.length > 500) {
    errors.push('Description cannot exceed 500 characters');
  }

  if (groupData.groupType && !['couples', 'organizations', 'family', 'friends', 'roommates', 'others'].includes(groupData.groupType)) {
    errors.push('Invalid group type');
  }

  if (groupData.is_active !== undefined && typeof groupData.is_active !== 'boolean') {
    errors.push('is_active must be a boolean');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Safe type casting with validation
export function safeCastToGroupWithRole(obj: unknown): GroupWithRole | null {
  if (isGroupWithRole(obj)) {
    return obj;
  }
  return null;
}

// Safe type casting for user groups (legacy compatibility)
export function safeCastToUserGroupWithRole(obj: unknown): UserGroupWithRole | null {
  if (isUserGroupWithRole(obj)) {
    return obj;
  }
  return null;
}

// Type definition for CreateGroup (import needed)
interface CreateGroup {
  name?: string;
  description?: string;
  groupType?: string;
  image_url?: string;
  is_active?: boolean;
}

// Type definition for UpdateGroup (import needed)
interface UpdateGroup {
  name?: string;
  description?: string;
  groupType?: string;
  image_url?: string;
  is_active?: boolean;
}