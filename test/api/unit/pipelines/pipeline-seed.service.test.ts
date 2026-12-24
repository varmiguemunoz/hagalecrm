import { describe, expect, it } from 'vitest'
import { PipelineSeedService } from '@/modules/pipelines'
import { InMemoryStageRepository } from '@test/support/in-memory-stages'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

function setUp() {
  const stages = new InMemoryStageRepository()
  return { stages, pipelineSeed: new PipelineSeedService(stages, immediateUnitOfWork) }
}

describe('PipelineSeedService', () => {
  it('creates the rentals stages in order and in the chosen language', async () => {
    const { pipelineSeed } = setUp()

    const stages = await pipelineSeed.seed({ crmId: 'crm_1', template: 'rentals', language: 'es' })

    expect(stages.map((stage) => stage.name)).toEqual([
      'Nuevo',
      'Contactado',
      'Calificado',
      'Documentos',
      'Estudio',
      'Depósito',
      'Mudado',
      'Perdido',
    ])
    expect(stages.map((stage) => stage.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })

  it('names the B2B stages in English when asked', async () => {
    const { pipelineSeed } = setUp()

    const stages = await pipelineSeed.seed({ crmId: 'crm_1', template: 'b2b', language: 'en' })

    expect(stages[2]).toMatchObject({ name: 'Meeting booked', category: 'qualified' })
  })

  it('every template starts with a new stage and ends with won and lost', async () => {
    const { pipelineSeed } = setUp()

    for (const template of ['rentals', 'b2b', 'generic'] as const) {
      const stages = await pipelineSeed.seed({ crmId: `crm_${template}`, template, language: 'es' })
      expect(stages.map((stage) => stage.category).slice(-2)).toEqual(['won', 'lost'])
      expect(stages[0]?.category).toBe('new')
    }
  })

  it('does not seed a CRM twice', async () => {
    const { pipelineSeed, stages } = setUp()
    await pipelineSeed.seed({ crmId: 'crm_1', template: 'generic', language: 'es' })

    await pipelineSeed.seed({ crmId: 'crm_1', template: 'rentals', language: 'es' })

    expect(await stages.listByCrm('crm_1')).toHaveLength(6)
  })

  it('has stages for every business type, closing with won and lost', async () => {
    const { pipelineSeed } = setUp()

    const services = await pipelineSeed.seed({ crmId: 'crm_services', template: 'services', language: 'es' })
    const products = await pipelineSeed.seed({ crmId: 'crm_products', template: 'products', language: 'en' })
    const courses = await pipelineSeed.seed({ crmId: 'crm_courses', template: 'courses', language: 'es' })

    expect(services.map((stage) => stage.name)).toContain('Contratado')
    expect(products.map((stage) => stage.name)).toContain('Sold')
    expect(courses.map((stage) => stage.name)).toContain('Inscrito')
    for (const stages of [services, products, courses]) {
      expect(stages.at(0)?.category).toBe('new')
      expect(stages.slice(-2).map((stage) => stage.category)).toEqual(['won', 'lost'])
    }
  })
})
