import type { IntakeMember } from '@/modules/intake/types/lead-intake.types'

function chooseOwner(members: IntakeMember[], ownerEmail: string | null, defaultOwnerId: string | null) {
  const byEmail = ownerEmail ? members.find((member) => member.email?.toLowerCase() === ownerEmail) : undefined
  if (byEmail) return byEmail.userId
  return members.some((member) => member.userId === defaultOwnerId) ? defaultOwnerId : null
}

export { chooseOwner }
