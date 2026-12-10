const WEBHOOK_EXAMPLE = {
  nombre: 'Laura Gómez',
  telefono: '+57 300 111 2233',
  correo: 'laura@example.com',
  fuente: 'Instagram',
  campana: 'Arriendos enero',
  responsable: 'pedro@tuempresa.com',
  valor: '2.500.000',
  moneda: 'COP',
  mensaje: 'Busco apartamento de dos habitaciones',
  datos_adicionales: { mascotas: '1', fecha_mudanza: '2027-01-15' },
}

export const WEBHOOK_FIELDS = [
  { names: 'nombre, name, first_name + last_name', label: 'fieldName' },
  { names: 'telefono, celular, whatsapp, phone', label: 'fieldPhone' },
  { names: 'correo, email', label: 'fieldEmail' },
  { names: 'empresa, company', label: 'fieldCompany' },
  { names: 'ciudad, city', label: 'fieldCity' },
  { names: 'fuente, campana, utm_source, utm_campaign', label: 'fieldSource' },
  { names: 'responsable, owner_email', label: 'fieldOwner' },
  { names: 'valor, value, moneda, currency', label: 'fieldValue' },
  { names: 'mensaje, comentario, message, notes', label: 'fieldNote' },
] as const

const VISIBLE_KEY_LENGTH = 8

export function maskedKey(keyPrefix: string) {
  return `${keyPrefix.slice(0, VISIBLE_KEY_LENGTH)}••••••••`
}

export const WEBHOOK_EXAMPLE_JSON = JSON.stringify(WEBHOOK_EXAMPLE, null, 2)
