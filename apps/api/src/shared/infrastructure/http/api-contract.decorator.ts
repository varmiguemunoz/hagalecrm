import { applyDecorators, RequestMethod } from '@nestjs/common'
import { HTTP_CODE_METADATA, METHOD_METADATA } from '@nestjs/common/constants'
import { ApiOperation, ApiResponse } from '@nestjs/swagger'
import type { ZodType } from 'zod'

interface ApiContractOptions {
  summary: string
  description?: string
  response?: ZodType
  isPublic?: boolean
}

const STATUS_DESCRIPTIONS: Record<number, string> = {
  200: 'Done.',
  201: 'Created.',
  204: 'Done. The answer has no body.',
}

function statusOf(handler: object): number {
  const httpCode = Reflect.getMetadata(HTTP_CODE_METADATA, handler) as number | undefined
  if (httpCode) return httpCode
  return Reflect.getMetadata(METHOD_METADATA, handler) === RequestMethod.POST ? 201 : 200
}

export function ApiContract({ summary, description, response, isPublic = false }: ApiContractOptions): MethodDecorator {
  return (target, key, descriptor) => {
    const status = statusOf(descriptor.value as object)
    const security = isPublic ? { security: [] } : {}
    const success = { status, description: STATUS_DESCRIPTIONS[status] ?? 'Done.' }
    applyDecorators(
      ApiOperation({ summary, description, ...security }),
      ApiResponse(response ? { ...success, standardSchema: response } : success),
    )(target, key, descriptor)
  }
}
