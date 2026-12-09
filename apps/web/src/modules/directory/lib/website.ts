export function websiteHref(website: string) {
  return /^https?:\/\//i.test(website) ? website : `https://${website}`
}
