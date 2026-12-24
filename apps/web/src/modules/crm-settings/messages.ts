import { defineMessages } from '@/modules/core/lib/i18n'

export const crmSettingsMessages = defineMessages(
  {
    title: 'Configuración',
    description: 'Tipo de negocio, captura de leads y avisos de este CRM.',
    convertTitle: 'Convertir en agencia',
    convertBody:
      'Crea una agencia con este CRM como su primer cliente. Después podrás crear CRMs para otros clientes. Esta acción no se puede deshacer.',
    agencyName: 'Nombre de la agencia',
    convert: 'Convertir en agencia',
    confirmTitle: '¿Convertir en {name}?',
    confirmBody: 'Serás Dueño de la agencia y este CRM quedará como su cliente. Los demás usuarios del CRM no cambian.',
    converted: '{name} está lista',
    convertFailed: 'No pudimos convertir el CRM. Inténtalo de nuevo.',
    typeTitle: 'Tipo de negocio',
    typeBody:
      'Cambiarlo no toca tu pipeline ni un tablero que ya personalizaste. Para ver el tablero del nuevo tipo, restaura la plantilla desde el tablero.',
    saveType: 'Guardar tipo',
    typeChanged: 'Tipo de negocio actualizado',
    typeFailed: 'No pudimos cambiar el tipo. Inténtalo de nuevo.',
  },
  {
    title: 'Settings',
    description: 'Business type, lead capture and notices for this CRM.',
    convertTitle: 'Turn into an agency',
    convertBody: "Create an agency with this CRM as its first client. Then you can create CRMs for other clients. This can't be undone.",
    agencyName: 'Agency name',
    convert: 'Turn into an agency',
    confirmTitle: 'Turn into {name}?',
    confirmBody: "You'll own the agency and this CRM becomes its client. The other users of the CRM don't change.",
    converted: '{name} is ready',
    convertFailed: "We couldn't convert the CRM. Try again.",
    typeTitle: 'Business type',
    typeBody:
      "Changing it doesn't touch your pipeline or a dashboard you already customized. To see the new type's dashboard, restore the template from the dashboard.",
    saveType: 'Save type',
    typeChanged: 'Business type updated',
    typeFailed: "We couldn't change the type. Try again.",
  },
)
