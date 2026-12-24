import { describe, expect, it } from 'vitest'
import { leadsExportFileName } from '@/modules/capture/lib/leads-export'

describe('leadsExportFileName', () => {
  it('names the file after the CRM and the day, without accents or spaces', () => {
    expect(leadsExportFileName('Clínica Sonrisa Ñ', new Date('2026-12-24T15:00:00'))).toBe('leads-clinica-sonrisa-n-2026-12-24.csv')
  })

  it('falls back to plain leads when the name has nothing usable', () => {
    expect(leadsExportFileName('***', new Date('2026-12-24T15:00:00'))).toBe('leads-2026-12-24.csv')
  })
})
