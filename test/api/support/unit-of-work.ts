import type { UnitOfWork } from '@/core/database/unit-of-work'

export const immediateUnitOfWork: UnitOfWork = { run: (work) => work() }
