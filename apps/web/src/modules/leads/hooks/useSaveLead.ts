import type { CreateLead, Lead } from '@hagalecrm/shared'
import { useCreateLead, useUpdateLead } from '@/modules/leads/hooks/leads.mutations'

export function useSaveLead(crmId: string, lead: Lead | null) {
  const createLead = useCreateLead(crmId)
  const updateLead = useUpdateLead(crmId, lead?.id ?? '')
  const mutation = lead ? updateLead : createLead

  const save = (fields: CreateLead, onSaved: () => void) => mutation.mutate(fields, { onSuccess: onSaved })
  return { save, isSaving: mutation.isPending, error: mutation.error }
}
