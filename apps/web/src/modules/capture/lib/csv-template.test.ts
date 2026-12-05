import { describe, expect, it } from 'vitest'
import { guessTargets } from '@/modules/capture/lib/column-mapping'
import { parseCsv } from '@/modules/capture/lib/csv'
import { buildTemplateCsv, templateHeaders, templateTargets } from '@/modules/capture/lib/csv-template'

describe('CSV template', () => {
  it('is read by the importer with every column in its place', () => {
    const table = parseCsv(buildTemplateCsv())

    expect(table.headers).toEqual(templateHeaders())
    expect(guessTargets(table.headers)).toEqual(templateTargets())
    expect(table.rows).toHaveLength(2)
  })

  it('starts with a byte order mark so Excel keeps the accents', () => {
    expect(buildTemplateCsv().charCodeAt(0)).toBe(0xfeff)
    expect(parseCsv(buildTemplateCsv()).rows[0]?.[4]).toBe('Medellín')
  })
})
