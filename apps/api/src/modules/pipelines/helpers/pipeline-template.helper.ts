import type { StageCategory } from '@/modules/pipelines/types/stage.types'

export type PipelineTemplate = 'rentals' | 'b2b' | 'generic'
export type ContentLanguage = 'es' | 'en'

interface TemplateStage {
  category: StageCategory
  names: Record<ContentLanguage, string>
}

const stage = (category: StageCategory, es: string, en: string): TemplateStage => ({ category, names: { es, en } })

const TEMPLATES: Record<PipelineTemplate, TemplateStage[]> = {
  rentals: [
    stage('new', 'Nuevo', 'New'),
    stage('contacted', 'Contactado', 'Contacted'),
    stage('qualified', 'Calificado', 'Qualified'),
    stage('in_progress', 'Documentos', 'Documents'),
    stage('in_progress', 'Estudio', 'Screening'),
    stage('in_progress', 'Depósito', 'Deposit'),
    stage('won', 'Mudado', 'Moved in'),
    stage('lost', 'Perdido', 'Lost'),
  ],
  b2b: [
    stage('new', 'Prospecto', 'Prospect'),
    stage('contacted', 'Contactado', 'Contacted'),
    stage('qualified', 'Reunión agendada', 'Meeting booked'),
    stage('in_progress', 'Propuesta enviada', 'Proposal sent'),
    stage('in_progress', 'Negociación', 'Negotiation'),
    stage('won', 'Ganado', 'Won'),
    stage('lost', 'Perdido', 'Lost'),
  ],
  generic: [
    stage('new', 'Nuevo', 'New'),
    stage('contacted', 'Contactado', 'Contacted'),
    stage('qualified', 'Calificado', 'Qualified'),
    stage('in_progress', 'Negociación', 'Negotiation'),
    stage('won', 'Ganado', 'Won'),
    stage('lost', 'Perdido', 'Lost'),
  ],
}

export function stagesFromTemplate(crmId: string, template: PipelineTemplate, language: ContentLanguage) {
  return TEMPLATES[template].map(({ category, names }, index) => ({ crmId, name: names[language], order: index + 1, category }))
}
