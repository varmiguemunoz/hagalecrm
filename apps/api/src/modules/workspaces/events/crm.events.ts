const CRM_EVENTS = {
  deleted: 'crm.deleted',
} as const

interface DeletedCrm {
  crmId: string
}

export { CRM_EVENTS, type DeletedCrm }
