const leadLink = (crmId: string, leadId: string) => `/crm/${crmId}/leads/${leadId}`
const tasksLink = (crmId: string) => `/crm/${crmId}/tasks`

export { leadLink, tasksLink }
