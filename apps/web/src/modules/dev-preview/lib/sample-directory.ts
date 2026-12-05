import type { CompanyDetail, ContactDetail } from '@hagalecrm/shared'
import { sampleLead1 } from '@/modules/dev-preview/lib/sample-crm-leads'

export const SAMPLE_CONTACT_ID = '665f1a2b3c4d5e6f7a8b9c71'
export const SAMPLE_COMPANY_ID = '665f1a2b3c4d5e6f7a8b9c81'

const stamps = { createdAt: '2026-12-02T15:00:00.000Z', updatedAt: '2026-12-02T15:00:00.000Z' }

const company = {
  id: SAMPLE_COMPANY_ID,
  name: 'Colegio Los Andes',
  website: 'colegiolosandes.example',
  phone: '+5746041234',
  city: 'Medellín',
  notes: 'Convenio de salud dental para 40 docentes.',
  ...stamps,
}

const contact = {
  id: SAMPLE_CONTACT_ID,
  name: 'Valentina Rojas',
  email: 'valentina.rojas@example.com',
  phone: '+573001234567',
  jobTitle: 'Coordinadora de bienestar',
  companyId: SAMPLE_COMPANY_ID,
  companyName: company.name,
  notes: null,
  ...stamps,
}

const linkedLead = { ...sampleLead1, contactId: SAMPLE_CONTACT_ID, companyId: SAMPLE_COMPANY_ID }
const secondLead = {
  ...sampleLead1,
  id: '665f1a2b3c4d5e6f7a8b9e09',
  name: 'Convenio docentes 2027',
  status: 'won' as const,
  valueCents: 1_200_000,
}

export const sampleContactDetail: ContactDetail = { contact, company, leads: [linkedLead, secondLead] }
export const sampleCompanyDetail: CompanyDetail = { company, contacts: [contact], leads: [linkedLead, secondLead] }
