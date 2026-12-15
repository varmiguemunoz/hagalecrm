import { describe, expect, it } from 'vitest'
import { buildImportRows, chunk, guessTargets } from '@/modules/capture/lib/column-mapping'
import { parseCsv } from '@/modules/capture/lib/csv'

describe('parseCsv', () => {
  it('reads quoted fields with commas, quotes and line breaks', () => {
    const table = parseCsv('﻿Nombre,Notas\r\n"Rojas, Valentina","Dijo ""sí""\nmañana"\r\n\r\n')

    expect(table.headers).toEqual(['Nombre', 'Notas'])
    expect(table.rows).toEqual([['Rojas, Valentina', 'Dijo "sí"\nmañana']])
  })

  it('detects the semicolons Excel uses in Spanish', () => {
    expect(parseCsv('Nombre;Teléfono\nAna;300 123 4567').rows).toEqual([['Ana', '300 123 4567']])
  })

  it('fills missing cells with empty text', () => {
    expect(parseCsv('a,b,c\n1').rows).toEqual([['1', '', '']])
  })
})

describe('column mapping', () => {
  it('guesses the lead fields and keeps unknown columns as extra details', () => {
    expect(guessTargets(['Nombre', 'Teléfono', 'Correo electrónico', 'Tratamiento', 'Celular'])).toEqual([
      'name',
      'phone',
      'email',
      'attribute',
      'attribute',
    ])
  })

  it('builds rows with field names, extra details and no ignored columns', () => {
    const rows = buildImportRows(['Nombre', 'Tratamiento', 'Interno'], ['name', 'attribute', 'ignore'], [['Ana', 'Ortodoncia', 'x']])

    expect(rows).toEqual([{ name: 'Ana', Tratamiento: 'Ortodoncia' }])
  })

  it('splits the rows in batches', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
  })
})
