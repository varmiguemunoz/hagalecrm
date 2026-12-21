import { UnitOfWork } from '@/core/database/unit-of-work'

class ImmediateUnitOfWork extends UnitOfWork {
  constructor() {
    super(null as never)
  }

  override run<Result>(work: () => Promise<Result>) {
    return work()
  }
}

export const immediateUnitOfWork = new ImmediateUnitOfWork()
