import type { User } from '@/modules/auth/domain/user'

export const USER_REPOSITORY = Symbol('UserRepository')

export interface UserRepository {
  findById(id: string): Promise<User | null>
  findByIds(ids: string[]): Promise<User[]>
  save(user: User): Promise<User>
  delete(id: string): Promise<void>
}
