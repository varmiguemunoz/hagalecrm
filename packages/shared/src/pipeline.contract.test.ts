import { describe, expect, it } from 'vitest'
import { saveStagesSchema } from './pipeline.contract.js'

const stage = (name: string, category: 'new' | 'contacted' | 'won' | 'lost') => ({ name, category })

describe('saveStagesSchema', () => {
  it('accepts an ordered pipeline that starts open', () => {
    const result = saveStagesSchema.safeParse({ stages: [stage('Nuevo', 'new'), stage('Contactado', 'contacted'), stage('Ganado', 'won')] })

    expect(result.success).toBe(true)
  })

  it('rejects two stages with the same name', () => {
    const result = saveStagesSchema.safeParse({ stages: [stage('Nuevo', 'new'), stage('nuevo', 'contacted')] })

    expect(result.success).toBe(false)
  })

  it('rejects a pipeline whose first stage is closed', () => {
    const result = saveStagesSchema.safeParse({ stages: [stage('Ganado', 'won'), stage('Nuevo', 'new')] })

    expect(result.success).toBe(false)
  })

  it('needs at least one stage', () => {
    expect(saveStagesSchema.safeParse({ stages: [] }).success).toBe(false)
  })
})
