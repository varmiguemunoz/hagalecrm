function parseAlertEmails(value: string | undefined) {
  if (!value) return []
  return value
    .split(',')
    .map((email) => email.trim())
    .filter((email) => email.length > 0)
}

export { parseAlertEmails }
