import type { Cache } from '@/shared/domain/cache'

export class InMemoryCache implements Cache {
  private readonly values = new Map<string, unknown>()

  async get<Value>(key: string) {
    return (this.values.get(key) as Value | undefined) ?? null
  }

  async set<Value>(key: string, value: Value) {
    this.values.set(key, value)
  }

  async remember<Value>(key: string, _ttlSeconds: number, load: () => Promise<Value>) {
    const cachedValue = await this.get<Value>(key)
    if (cachedValue !== null) return cachedValue

    const freshValue = await load()
    this.values.set(key, freshValue)
    return freshValue
  }

  async forget(key: string) {
    this.values.delete(key)
  }
}
