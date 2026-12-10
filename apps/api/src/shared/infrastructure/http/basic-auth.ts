import { timingSafeEqual } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'

function sameText(given: string, expected: string) {
  const givenBytes = Buffer.from(given)
  const expectedBytes = Buffer.from(expected)
  return givenBytes.length === expectedBytes.length && timingSafeEqual(givenBytes, expectedBytes)
}

function credentialsOf(request: Request) {
  const header = request.headers.authorization ?? ''
  if (!header.startsWith('Basic ')) return ''
  return Buffer.from(header.slice('Basic '.length), 'base64').toString('utf8')
}

export function basicAuth(user: string, password: string) {
  return (request: Request, response: Response, next: NextFunction) => {
    if (sameText(credentialsOf(request), `${user}:${password}`)) return next()
    response.setHeader('WWW-Authenticate', 'Basic realm="HagaleCRM API docs"')
    response.status(401).send('Unauthorized')
  }
}
