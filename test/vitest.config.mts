import { fileURLToPath, URL } from 'node:url'
import swc from 'unplugin-swc'
import { defineConfig } from 'vitest/config'

const pathTo = (path: string) => fileURLToPath(new URL(path, import.meta.url))

const apiAliases = { '@test': pathTo('./api'), '@': pathTo('../apps/api/src') }
const workerAliases = { '@test': pathTo('./worker'), '@': pathTo('../apps/worker/src') }
const decorators = swc.vite({ module: { type: 'es6' } })

const unitEnv = {
  MONGODB_URI: 'mongodb://localhost:27017',
  REDIS_URL: 'redis://localhost:6379',
  FRONTEND_URL: 'http://localhost:5173',
  CLERK_SECRET_KEY: 'sk_test_unit',
  CLERK_WEBHOOK_SIGNING_SECRET: 'whsec_unit',
}

const e2eOptions = { fileParallelism: false, hookTimeout: 120_000 }

export default defineConfig({
  test: {
    projects: [
      {
        test: { name: 'shared', include: ['shared/**/*.test.ts'] },
      },
      {
        resolve: { alias: apiAliases },
        test: { name: 'api', include: ['api/unit/**/*.test.ts'], env: unitEnv },
      },
      {
        plugins: [decorators],
        resolve: { alias: apiAliases },
        test: { name: 'api-e2e', include: ['api/e2e/**/*.e2e.test.ts'], globalSetup: ['api/support/global-setup.ts'], ...e2eOptions },
      },
      {
        plugins: [decorators],
        resolve: { alias: workerAliases },
        test: {
          name: 'worker-e2e',
          include: ['worker/e2e/**/*.e2e.test.ts'],
          globalSetup: ['worker/support/global-setup.ts'],
          server: { deps: { external: [/apps\/api\/dist/] } },
          ...e2eOptions,
        },
      },
      {
        resolve: { alias: { '@': pathTo('../apps/web/src') } },
        test: { name: 'web', include: ['web/unit/**/*.test.ts'] },
      },
    ],
  },
})
