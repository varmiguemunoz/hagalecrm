import { MongoMemoryServer } from 'mongodb-memory-server'

let mongo: MongoMemoryServer

export async function setup() {
  mongo = await MongoMemoryServer.create()

  process.env.MONGODB_URI = mongo.getUri()
  process.env.MONGODB_DB_NAME = 'hagalecrm-e2e'
  process.env.FRONTEND_URL = 'http://localhost:5173'
  process.env.CLERK_SECRET_KEY = 'sk_test_e2e'
  process.env.CLERK_WEBHOOK_SIGNING_SECRET = 'whsec_e2e'
}

export async function teardown() {
  await mongo.stop()
}
