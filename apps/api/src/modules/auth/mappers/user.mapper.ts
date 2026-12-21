import type { UserDocument } from '@/modules/auth/schemas/user.schema'
import type { User } from '@/modules/auth/types/user.types'

function toUser(document: UserDocument): User {
  const { _id, ...fields } = document
  return { id: _id, ...fields, phone: fields.phone ?? null }
}

export { toUser }
