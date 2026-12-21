import type { UserJSON } from '@clerk/backend'
import type { UserProfile } from '@/modules/auth/types/user.types'

function toUserProfile(user: UserJSON): UserProfile {
  const primaryEmail = user.email_addresses.find((email) => email.id === user.primary_email_address_id)
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ')

  return {
    email: primaryEmail?.email_address ?? null,
    name: fullName || null,
    imageUrl: user.image_url,
  }
}

export { toUserProfile }
