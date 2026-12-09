import { inviteMembersSchema } from '@hagalecrm/shared'

export const inviteFormSchema = inviteMembersSchema.omit({ language: true })
