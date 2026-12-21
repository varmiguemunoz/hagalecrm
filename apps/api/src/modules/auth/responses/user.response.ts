import type { CurrentUser } from '@hagalecrm/shared'
import type { User } from '@/modules/auth/types/user.types'

function toCurrentUser(user: User): CurrentUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    imageUrl: user.imageUrl,
    createdAt: user.createdAt.toISOString(),
  }
}

export { toCurrentUser }
