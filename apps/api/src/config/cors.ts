import type { CorsOptions, CorsOptionsDelegate } from '@nestjs/common/interfaces/external/cors-options.interface'
import type { Request } from 'express'

const PUBLIC_INTAKE_PATH = '/intake/'

export function corsFor(frontendUrl: string): CorsOptionsDelegate<Request> {
  const appCors: CorsOptions = { origin: frontendUrl }
  const intakeCors: CorsOptions = { origin: '*', methods: ['POST'] }

  return (request, callback) => callback(null, request.url.startsWith(PUBLIC_INTAKE_PATH) ? intakeCors : appCors)
}
