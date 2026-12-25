import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { RedisMemoryServer } from 'redis-memory-server'

let mongo: MongoMemoryReplSet
let redis: RedisMemoryServer

export async function setup() {
  mongo = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } })
  redis = await RedisMemoryServer.create()

  process.env.MONGODB_URI = mongo.getUri()
  process.env.MONGODB_DB_NAME = 'hagalecrm-e2e'
  process.env.REDIS_URL = `redis://${await redis.getHost()}:${await redis.getPort()}`
  process.env.FRONTEND_URL = 'http://localhost:5173'
  process.env.CLERK_SECRET_KEY = 'sk_test_e2e'
  process.env.CLERK_WEBHOOK_SIGNING_SECRET = 'whsec_e2e'
  process.env.ALERT_EMAILS = 'alerts@hagale.test'
  process.env.SECRETS_KEY = Buffer.alloc(32, 1).toString('base64')
}

export async function teardown() {
  await Promise.all([mongo.stop(), redis.stop()])
}
