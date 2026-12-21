const FIVE_MINUTES = 5
const DAY_IN_MINUTES = 24 * 60

function firstContactStats(minutes: number[]) {
  const sorted = [...minutes].sort((first, second) => first - second)
  const middle = Math.floor(sorted.length / 2)
  const median = sorted.length === 0 ? null : sorted.length % 2 ? sorted[middle] : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2

  return {
    medianMinutes: median === null || median === undefined ? null : Math.round(median),
    within5Minutes: sorted.filter((value) => value <= FIVE_MINUTES).length,
    within24Hours: sorted.filter((value) => value <= DAY_IN_MINUTES).length,
    contacted: sorted.length,
  }
}

export { firstContactStats }
