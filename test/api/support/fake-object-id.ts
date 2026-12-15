import { randomBytes } from 'node:crypto'

export function fakeObjectId() {
  return randomBytes(12).toString('hex')
}
