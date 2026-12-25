import { describe, expect, it } from 'vitest'
import { readLeadPayload } from '@/modules/intake/helpers/lead-payload.helper'

describe('readLeadPayload', () => {
  it('reads Spanish and English field names and keeps the rest as attributes', () => {
    const reading = readLeadPayload({
      Nombre: 'Valentina Rojas',
      'Correo electrónico': 'Valentina@Example.com',
      Teléfono: '+57 300 123 4567',
      utm_campaign: 'Diciembre',
      Tratamiento: 'Ortodoncia',
    })

    expect(reading.fields).toMatchObject({
      name: 'Valentina Rojas',
      email: 'valentina@example.com',
      phone: '+57 300 123 4567',
      campaign: 'Diciembre',
      attributes: { Tratamiento: 'Ortodoncia' },
    })
  })

  it('joins first and last name and reads nested answers', () => {
    const reading = readLeadPayload({ answers: { first_name: 'Ana', last_name: 'Ruiz', whatsapp: '3001234567' } })

    expect(reading.fields).toMatchObject({ name: 'Ana Ruiz', phone: '3001234567' })
  })

  it('never takes the CRM from the payload', () => {
    const reading = readLeadPayload({ email: 'ana@example.com', crmId: '665f1a2b3c4d5e6f7a8b9c99', api_key: 'x' })

    expect(reading.fields?.attributes).toEqual({})
  })

  it('needs a phone or an email', () => {
    expect(readLeadPayload({ name: 'Ana' }).problem).toBe('missing_contact')
    expect(readLeadPayload({ email: 'not-an-email' }).problem).toBe('invalid_email')
    expect(readLeadPayload('hello').problem).toBe('not_an_object')
  })

  it('uses the email as name when the form has no name', () => {
    expect(readLeadPayload({ email: 'ana@example.com' }).fields?.name).toBe('ana@example.com')
  })
})

describe('webhook extras', () => {
  it('reads owner, value, currency, message and any additional data', () => {
    const reading = readLeadPayload({
      nombre: 'Laura Gómez',
      telefono: '3001112233',
      responsable: 'Pedro@Example.com',
      valor: '2.500.000',
      moneda: 'cop',
      mensaje: 'Busco apartamento para enero',
      datos_adicionales: { mascotas: '2', fecha_mudanza: '2027-01-15' },
    })

    expect(reading.extras).toEqual({ ownerEmail: 'pedro@example.com', note: 'Busco apartamento para enero' })
    expect(reading.fields).toMatchObject({
      valueCents: 250_000_000,
      currency: 'COP',
      attributes: { mascotas: '2', fecha_mudanza: '2027-01-15' },
    })
  })

  it('keeps the ad click apart from the attributes, building fbc from fbclid', () => {
    const receivedAt = new Date('2026-12-20T15:00:00.000Z')

    const reading = readLeadPayload({ email: 'ana@example.com', FbClid: 'AbC123', tracking: { _fbp: 'fb.1.1.999' } }, receivedAt)

    expect(reading.fields).toMatchObject({ adClick: { fbc: `fb.1.${receivedAt.getTime()}.AbC123`, fbp: 'fb.1.1.999' }, attributes: {} })
  })

  it('prefers the fbc cookie the form sends over fbclid', () => {
    const reading = readLeadPayload({ email: 'ana@example.com', fbclid: 'AbC123', _fbc: 'fb.1.111.Zz' })

    expect(reading.fields?.adClick).toEqual({ fbc: 'fb.1.111.Zz', fbp: null })
  })

  it('has no ad click when the form sends none', () => {
    expect(readLeadPayload({ email: 'ana@example.com' }).fields?.adClick).toBeNull()
  })
})
