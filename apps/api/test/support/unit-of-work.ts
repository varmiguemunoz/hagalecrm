import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export const immediateUnitOfWork: UnitOfWork = { run: (work) => work() }
