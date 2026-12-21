import type { CountByKey, SeriesPoint } from '@/modules/leads'

const DISCARD_CATEGORIES = ['invalid', 'duplicate', 'spam', 'not_interested', 'unreachable', 'other'] as const

function formatSeries(series: SeriesPoint[]) {
  return series.map((point) => ({ ...point, bucket: point.bucket.toISOString() }))
}

function formatDiscardReasons(counts: CountByKey[]) {
  return knownCounts(DISCARD_CATEGORIES, counts)
}

function knownCounts<Key extends string>(keys: readonly Key[], counts: CountByKey[]) {
  return counts.flatMap(({ key, count }) => {
    const known = keys.find((candidate) => candidate === key)
    return known ? [{ key: known, count }] : []
  })
}

export { formatSeries, formatDiscardReasons, knownCounts }
