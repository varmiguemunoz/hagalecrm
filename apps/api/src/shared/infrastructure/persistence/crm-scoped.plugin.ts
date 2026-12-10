import type { Schema } from 'mongoose'

const FILTERED_QUERIES = [
  'find',
  'findOne',
  'countDocuments',
  'updateOne',
  'updateMany',
  'deleteOne',
  'deleteMany',
  'findOneAndUpdate',
  'findOneAndDelete',
  'findOneAndReplace',
  'replaceOne',
] as const

export class MissingCrmScopeError extends Error {
  constructor(operation: string) {
    super(`A "${operation}" on a CRM collection must filter by crmId`)
  }
}

export function crmScopedPlugin(schema: Schema) {
  for (const operation of FILTERED_QUERIES) {
    schema.pre(operation, function () {
      if (!hasCrmId(this.getFilter())) throw new MissingCrmScopeError(operation)
    })
  }

  schema.pre('aggregate', function () {
    const firstStage = this.pipeline()[0]
    const firstMatch = firstStage && '$match' in firstStage ? firstStage.$match : undefined
    if (!hasCrmId(firstMatch)) throw new MissingCrmScopeError('aggregate')
  })
}

function hasCrmId(filter: Record<string, unknown> | undefined) {
  return filter?.crmId !== undefined && filter.crmId !== null
}
