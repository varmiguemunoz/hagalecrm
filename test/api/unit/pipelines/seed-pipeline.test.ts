import { describe, expect, it } from 'vitest'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { InMemoryStageRepository } from '@test/support/in-memory-stages'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

function setUp() {
  const stages = new InMemoryStageRepository()
  return { stages, seedPipeline: new SeedPipeline(stages, immediateUnitOfWork) }
}

describe('SeedPipeline', () => {
  it('creates the rentals stages in order and in the chosen language', async () => {
    const { seedPipeline } = setUp()

    const stages = await seedPipeline.execute({ crmId: 'crm_1', template: 'rentals', language: 'es' })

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
    const { seedPipeline } = setUp()

    const stages = await seedPipeline.execute({ crmId: 'crm_1', template: 'b2b', language: 'en' })

    expect(stages[2]).toMatchObject({ name: 'Meeting booked', category: 'qualified' })
  })

  it('every template starts with a new stage and ends with won and lost', async () => {
    const { seedPipeline } = setUp()

    for (const template of ['rentals', 'b2b', 'generic'] as const) {
      const stages = await seedPipeline.execute({ crmId: `crm_${template}`, template, language: 'es' })
      expect(stages.map((stage) => stage.category).slice(-2)).toEqual(['won', 'lost'])
      expect(stages[0]?.category).toBe('new')
    }
  })

  it('does not seed a CRM twice', async () => {
    const { seedPipeline, stages } = setUp()
    await seedPipeline.execute({ crmId: 'crm_1', template: 'generic', language: 'es' })

    await seedPipeline.execute({ crmId: 'crm_1', template: 'rentals', language: 'es' })

    expect(await stages.listByCrm('crm_1')).toHaveLength(6)
  })
})
