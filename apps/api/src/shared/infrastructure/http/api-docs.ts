import type { INestApplication } from '@nestjs/common'
import { DocumentBuilder, type StandardSchemaConverter, SwaggerModule } from '@nestjs/swagger'
import { z } from 'zod'
import { env } from '@/shared/infrastructure/config/env'
import { basicAuth } from '@/shared/infrastructure/http/basic-auth'

const DOCS_PATH = 'docs'
const DOCS_JSON_PATH = 'docs/json'

const DESCRIPTION = [
  'HágaleCRM REST API.',
  'Send the Clerk session token as `Authorization: Bearer <token>` on every route that is not marked as public.',
  'Errors answer with `{ statusCode, message, reason? }`.',
].join('\n\n')

const zodToOpenApi: StandardSchemaConverter = (schema, { schemaType }) => {
  if (!(schema instanceof z.ZodType)) return undefined
  return { schema: z.toJSONSchema(schema, { target: 'openapi-3.0', io: schemaType, unrepresentable: 'any' }) }
}

function docsCredentials() {
  if (!env.DOCS_USER || !env.DOCS_PASSWORD) return null
  return { user: env.DOCS_USER, password: env.DOCS_PASSWORD }
}

export function setupApiDocs(app: INestApplication) {
  const isProduction = env.NODE_ENV === 'production'
  const credentials = docsCredentials()
  if (isProduction && !credentials) return
  if (isProduction && credentials) app.use(`/${DOCS_PATH}`, basicAuth(credentials.user, credentials.password))

  const config = new DocumentBuilder()
    .setTitle('HágaleCRM API')
    .setDescription(DESCRIPTION)
    .setVersion('1.0')
    .addBearerAuth()
    .addSecurityRequirements('bearer')
    .build()
  const document = SwaggerModule.createDocument(app, config, { standardSchemaConverter: zodToOpenApi })
  SwaggerModule.setup(DOCS_PATH, app, document, { jsonDocumentUrl: DOCS_JSON_PATH })
}
