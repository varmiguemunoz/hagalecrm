import type { RawBodyRequest } from '@nestjs/common'
import type { Request as ExpressRequest } from 'express'

function toFetchRequest(request: RawBodyRequest<ExpressRequest>): Request {
  const headers = new Headers()
  for (const [name, value] of Object.entries(request.headers)) {
    if (typeof value === 'string') headers.set(name, value)
  }

  const body = request.rawBody ? new Uint8Array(request.rawBody) : null
  return new Request(`http://localhost${request.originalUrl}`, { method: 'POST', headers, body })
}

export { toFetchRequest }
