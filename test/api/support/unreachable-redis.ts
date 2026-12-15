import { Redis } from 'ioredis'

export function createUnreachableRedis() {
  return new Redis({ host: '127.0.0.1', port: 1, lazyConnect: true, enableOfflineQueue: false })
}
