import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import juice from 'juice'

export type EmailTemplate = 'message' | 'weekly-report' | 'stat-row'
export type TemplateValues = Record<string, string>

export interface EmailPage {
  language: string
  subject: string
  footer: string
}

const TEMPLATES_DIR = join(__dirname, 'templates')
const PLACEHOLDER = /\{\{\{\s*(\w+)\s*\}\}\}|\{\{\s*(\w+)\s*\}\}/g
const templates = new Map<string, string>()

export function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

export function fillTemplate(template: string, values: TemplateValues) {
  return template.replace(PLACEHOLDER, (_match, rawName?: string, escapedName?: string) => {
    const value = values[rawName ?? escapedName ?? '']
    if (value === undefined) throw new Error(`The email needs a value for "${rawName ?? escapedName}"`)
    return rawName ? value : escapeHtml(value)
  })
}

export function renderPart(name: EmailTemplate, values: TemplateValues) {
  return fillTemplate(readTemplate(`${name}.html`), values)
}

export function renderEmailHtml(name: EmailTemplate, page: EmailPage, values: TemplateValues) {
  const content = renderPart(name, values)
  const css = readTemplate('email.css')
  return juice(fillTemplate(readTemplate('layout.html'), { ...page, content, css }))
}

function readTemplate(file: string) {
  const known = templates.get(file)
  if (known) return known
  const template = readFileSync(join(TEMPLATES_DIR, file), 'utf8')
  templates.set(file, template)
  return template
}
