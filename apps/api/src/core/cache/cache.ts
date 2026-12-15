export const CACHE = Symbol('Cache')

export interface Cache {
  get<Value>(key: string): Promise<Value | null>
  set<Value>(key: string, value: Value, ttlSeconds: number): Promise<void>
  remember<Value>(key: string, ttlSeconds: number, load: () => Promise<Value>): Promise<Value>
  forget(key: string): Promise<void>
}
