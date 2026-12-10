import type { NextFunction, Request, Response } from 'express'
import { describe, expect, it } from 'vitest'
import { basicAuth } from '@/shared/infrastructure/http/basic-auth'

function requestWith(user: string, password: string) {
  const token = Buffer.from(`${user}:${password}`).toString('base64')
  return { headers: { authorization: `Basic ${token}` } } as Request
}

function run(request: Request) {
  const answer = { status: 0, passed: false, headers: {} as Record<string, string> }
  const response = {
    setHeader: (name: string, value: string) => (answer.headers[name] = value),
    status: (code: number) => {
      answer.status = code
      return { send: () => undefined }
    },
  } as unknown as Response
  const next: NextFunction = () => {
    answer.passed = true
  }
  basicAuth('miguel', 'a-long-docs-password')(request, response, next)
  return answer
}

describe('Docs password', () => {
  it('lets in whoever knows the user and the password', () => {
    expect(run(requestWith('miguel', 'a-long-docs-password')).passed).toBe(true)
  })

  it('asks for the password when it is wrong or missing', () => {
    const wrong = run(requestWith('miguel', 'guess'))
    const missing = run({ headers: {} } as Request)

    expect(wrong).toMatchObject({ passed: false, status: 401 })
    expect(missing).toMatchObject({ passed: false, status: 401 })
    expect(wrong.headers['WWW-Authenticate']).toContain('Basic')
  })
})
