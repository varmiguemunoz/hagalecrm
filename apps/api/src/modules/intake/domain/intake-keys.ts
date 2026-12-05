export const INTAKE_KEYS = Symbol('IntakeKeys')

export interface IntakeKeys {
  create(): { key: string; keyHash: string; keyPrefix: string }
  hash(key: string): string
}
