import { describe, expect, it } from 'vitest'
import { fillTemplate, renderEmailHtml, renderPart } from '@/shared/infrastructure/email/email-templates'

const page = { language: 'es', subject: 'Nuevo lead', footer: 'Recibes este aviso porque eres parte del CRM.' }

describe('Email templates', () => {
  it('escapes double braces and keeps triple braces as they are', () => {
    const html = fillTemplate('<p>{{name}}</p>{{{extra}}}', { name: '<b>Ana & Co</b>', extra: '<hr />' })

    expect(html).toBe('<p>&lt;b&gt;Ana &amp; Co&lt;/b&gt;</p><hr />')
  })

  it('refuses to send an email with a missing value', () => {
    expect(() => fillTemplate('<p>{{name}}</p>', {})).toThrow('The email needs a value for "name"')
  })

  it('puts the content in the layout with the styles inline', () => {
    const html = renderEmailHtml('message', page, { intro: 'Llegó Valentina.', action: 'Ver lead', link: 'https://app.test/lead' })

    expect(html).toContain('Llegó Valentina.')
    expect(html).toContain('href="https://app.test/lead"')
    expect(html).toMatch(/<a class="button"[^>]*style="[^"]*background: ?#e0782f/)
    expect(html).not.toContain('<style>')
  })

  it('builds the rows of a report from their own template', () => {
    const rows = renderPart('stat-row', { label: 'Ganados', value: '3' })

    expect(rows).toContain('<td class="stat-label">Ganados</td>')
    expect(rows).toContain('<td class="stat-value">3</td>')
  })
})
