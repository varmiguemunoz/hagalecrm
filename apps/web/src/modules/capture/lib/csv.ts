import type { CsvTable } from '@/modules/capture/types/capture.types'

const BYTE_ORDER_MARK = '﻿'

function detectDelimiter(text: string) {
  const firstLine = text.slice(0, text.search(/\r?\n|$/))
  const semicolons = firstLine.split(';').length
  const commas = firstLine.split(',').length
  return semicolons > commas ? ';' : ','
}

function parseRecords(text: string, delimiter: string) {
  const records: string[][] = []
  let record: string[] = []
  let field = ''
  let inQuotes = false

  const endField = () => {
    record.push(field)
    field = ''
  }
  const endRecord = () => {
    endField()
    records.push(record)
    record = []
  }

  for (let index = 0; index < text.length; index++) {
    const char = text[index]
    if (inQuotes) {
      if (char === '"' && text[index + 1] === '"') {
        field += '"'
        index++
      } else if (char === '"') inQuotes = false
      else field += char
    } else if (char === '"') inQuotes = true
    else if (char === delimiter) endField()
    else if (char === '\n') endRecord()
    else if (char !== '\r') field += char
  }
  if (field !== '' || record.length > 0) endRecord()

  return records
}

const isBlank = (record: string[]) => record.every((value) => value.trim() === '')

export function parseCsv(input: string): CsvTable {
  const text = input.startsWith(BYTE_ORDER_MARK) ? input.slice(1) : input
  const [headerRecord = [], ...records] = parseRecords(text, detectDelimiter(text)).filter((record) => !isBlank(record))
  const headers = headerRecord.map((header) => header.trim())

  return { headers, rows: records.map((record) => headers.map((_, column) => (record[column] ?? '').trim())) }
}
