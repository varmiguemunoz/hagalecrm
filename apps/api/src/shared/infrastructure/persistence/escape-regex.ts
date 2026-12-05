const REGEX_SPECIAL_CHARACTERS = /[.*+?^${}()|[\]\\]/g

export function escapeRegex(text: string) {
  return text.replace(REGEX_SPECIAL_CHARACTERS, '\\$&')
}
