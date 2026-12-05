import { defineRailway, github, mongo, preserve, project, redis, service } from 'railway/iac'

const REPOSITORY = 'varmiguemunoz/hagalecrm'
const BRANCH = 'master'

const APP_DOMAIN = 'app.hagalecrm.com'
const API_DOMAIN = 'api.hagalecrm.com'
const API_PORT = 3000
const WEB_PORT = 8080

const SHARED_WATCH_PATTERNS = ['packages/shared/**', 'pnpm-lock.yaml', 'package.json', 'turbo.json']

export default defineRailway((context) => {
  const isProduction = context.isEnvironment('production')

  const database = mongo('mongo', { volume: { sizeMB: 5120 } })
  const cache = redis('redis')

  const api = service('api', {
    source: github(REPOSITORY, { branch: BRANCH, checkSuites: true }),
    build: {
      builder: 'DOCKERFILE',
      dockerfilePath: 'infrastructure/docker/api.Dockerfile',
      watchPatterns: ['apps/api/**', 'infrastructure/docker/api.Dockerfile', ...SHARED_WATCH_PATTERNS],
    },
    deploy: {
      healthcheckPath: '/health',
      healthcheckTimeout: 60,
      restartPolicyType: 'ON_FAILURE',
      restartPolicyMaxRetries: 5,
    },
    domains: isProduction ? [{ domain: API_DOMAIN, port: API_PORT }] : [],
    env: {
      PORT: String(API_PORT),
      MONGODB_URI: database.env.MONGO_URL,
      MONGODB_DB_NAME: 'hagalecrm',
      REDIS_URL: cache.env.REDIS_URL,
      FRONTEND_URL: isProduction ? `https://${APP_DOMAIN}` : preserve(),
      CLERK_SECRET_KEY: preserve(),
      CLERK_WEBHOOK_SIGNING_SECRET: preserve(),
      RESEND_API_KEY: preserve(),
      EMAIL_FROM: 'HágaleCRM <noreply@alimunozadvisory.com>',
      JOBS_ENABLED: 'true',
      REPORT_TIMEZONE: 'America/Bogota',
    },
  })

  const web = service('web', {
    source: github(REPOSITORY, { branch: BRANCH, checkSuites: true }),
    build: {
      builder: 'DOCKERFILE',
      dockerfilePath: 'infrastructure/docker/web.Dockerfile',
      watchPatterns: ['apps/web/**', 'infrastructure/docker/web.Dockerfile', 'infrastructure/docker/Caddyfile', ...SHARED_WATCH_PATTERNS],
    },
    deploy: {
      healthcheckPath: '/',
      restartPolicyType: 'ON_FAILURE',
      restartPolicyMaxRetries: 5,
    },
    domains: isProduction ? [{ domain: APP_DOMAIN, port: WEB_PORT }] : [],
    env: {
      PORT: String(WEB_PORT),
      VITE_API_URL: isProduction ? `https://${API_DOMAIN}` : preserve(),
      VITE_CLERK_PUBLISHABLE_KEY: preserve(),
    },
  })

  return project('hagalecrm', { resources: [web, api, database, cache] })
})
