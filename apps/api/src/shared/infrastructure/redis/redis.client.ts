import { Redis } from 'ioredis'

export const REDIS_CLIENT = Symbol('RedisClient')

export function createRedisClient(url: string) {
  return new Redis(url, { family: 0 })
}

export function isRedisReady(redis: Redis) {
  return redis.status === 'ready'
}
