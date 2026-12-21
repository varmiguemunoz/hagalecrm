const MAX_PAYLOAD_LENGTH = 4000

function payloadSnapshot(payload: unknown) {
  const text = JSON.stringify(payload ?? null) ?? 'null'
  return text.length > MAX_PAYLOAD_LENGTH ? `${text.slice(0, MAX_PAYLOAD_LENGTH)}…` : text
}

export { payloadSnapshot }
