import type { Activity } from '@hagalecrm/shared'
import { describe, expect, it } from 'vitest'
import { isOverdue } from '@/modules/activities/lib/task-due'

const now = new Date('2026-12-08T15:00:00Z')
const task = (dueAt: string | null, completedAt: string | null = null) => ({ dueAt, completedAt }) as Activity

describe('isOverdue', () => {
  it('is overdue when the due date passed and the task is open', () => {
    expect(isOverdue(task('2026-12-08T14:00:00Z'), now)).toBe(true)
  })

  it('is not overdue when it is done, has no date or is still ahead', () => {
    expect(isOverdue(task('2026-12-08T14:00:00Z', '2026-12-08T14:30:00Z'), now)).toBe(false)
    expect(isOverdue(task(null), now)).toBe(false)
    expect(isOverdue(task('2026-12-09T14:00:00Z'), now)).toBe(false)
  })
})
