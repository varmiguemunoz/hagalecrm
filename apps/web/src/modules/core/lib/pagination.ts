export function countPages(total: number, pageSize: number) {
  return Math.max(1, Math.ceil(total / pageSize))
}

export function describeRange(page: number, pageSize: number, total: number) {
  if (total === 0) return { from: 0, to: 0 }
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return { from, to }
}
