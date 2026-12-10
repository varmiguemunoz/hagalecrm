import type { z } from 'zod'
import type { inviteFormSchema } from '@/modules/team/lib/invite-form'
import type { InvitationOutcome } from '@hagalecrm/shared'

export type InviteFormValues = z.infer<typeof inviteFormSchema>

export type RowOutcomes = Record<string, InvitationOutcome>
