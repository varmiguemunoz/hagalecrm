export function safeRedirectPath(path: string | null | undefined, fallback = '/') {
  if (!path) return fallback

  const isRelativePath = path.startsWith('/')
  const pointsToAnotherSite = path.startsWith('//') || path.startsWith('/\\')
  return isRelativePath && !pointsToAnotherSite ? path : fallback
}
