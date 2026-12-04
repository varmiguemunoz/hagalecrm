import type { UserProfile } from './user'

export const IDENTITY_PROVIDER = Symbol('IdentityProvider')

export interface IdentityProvider {
  getProfile(userId: string): Promise<UserProfile>
}
