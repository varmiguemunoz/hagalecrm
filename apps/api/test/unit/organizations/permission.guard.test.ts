import type { Permission } from '@hagalecrm/shared'
import type { ExecutionContext } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { describe, expect, it } from 'vitest'
import { PermissionGuard } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { WorkspaceRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'

const sellerAccess = { kind: 'crm', role: 'seller' } as WorkspaceRequestAccess

function createGuard(requiredPermission: Permission | undefined) {
  const reflector = { getAllAndOverride: () => requiredPermission } as unknown as Reflector
  return new PermissionGuard(reflector)
}

function contextWith(access: WorkspaceRequestAccess | undefined) {
  return {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ access }) }),
  } as unknown as ExecutionContext
}

describe('PermissionGuard', () => {
  it('lets a route without a required permission through', () => {
    expect(createGuard(undefined).canActivate(contextWith(sellerAccess))).toBe(true)
  })

  it('lets a role with the permission through', () => {
    expect(createGuard('crm:read').canActivate(contextWith(sellerAccess))).toBe(true)
  })

  it('stops a role without the permission', () => {
    expect(() => createGuard('crm:settings:manage').canActivate(contextWith(sellerAccess))).toThrow('Your role does not allow this action')
  })

  it('stops a request that has no workspace access', () => {
    expect(() => createGuard('crm:read').canActivate(contextWith(undefined))).toThrow()
  })
})
