function slugOf(name: string) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function dayOf(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function leadsExportFileName(crmName: string, date: Date) {
  const parts = ['leads', slugOf(crmName), dayOf(date)].filter(Boolean)
  return `${parts.join('-')}.csv`
}
