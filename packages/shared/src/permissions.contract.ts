import type { Role } from './membership.contract.js'

export const PERMISSIONS = [
  'agency:manage',
  'agency:crms:read',
  'agency:crms:manage',
  'agency:team:manage',
  'crm:read',
  'crm:settings:manage',
  'crm:delete',
  'crm:dashboard:manage',
  'crm:users:manage',
  'crm:guarantee:read',
  'crm:leads:delete',
  'crm:leads:transfer',
  'crm:tasks:read_all',
] as const

export type Permission = (typeof PERMISSIONS)[number]

const PERMISSIONS_BY_ROLE: Record<Role, readonly Permission[]> = {
  owner: ['agency:manage', 'agency:crms:read', 'agency:crms:manage', 'agency:team:manage'],
  agency_admin: ['agency:crms:read', 'agency:crms:manage'],
  admin: [
    'crm:read',
    'crm:settings:manage',
    'crm:delete',
    'crm:dashboard:manage',
    'crm:users:manage',
    'crm:guarantee:read',
    'crm:leads:delete',
    'crm:leads:transfer',
    'crm:tasks:read_all',
  ],
  seller: ['crm:read'],
}

export function can(role: Role, permission: Permission) {
  return PERMISSIONS_BY_ROLE[role].includes(permission)
}
