export const UNIT_OF_WORK = Symbol('UnitOfWork')

export interface UnitOfWork {
  run<Result>(work: () => Promise<Result>): Promise<Result>
}
