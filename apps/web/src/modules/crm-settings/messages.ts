import { defineMessages } from '@/modules/core/lib/i18n'

export const crmSettingsMessages = defineMessages(
  {
    navSettings: 'Configuración',
    title: 'Configuración',
    description: 'Ajustes del CRM que solo pueden cambiar sus Admins.',
    convertTitle: 'Convertir en agencia',
    convertBody:
      'Crea una agencia con este CRM como su primer cliente. Después podrás crear CRMs para otros clientes. Esta acción no se puede deshacer.',
    agencyName: 'Nombre de la agencia',
    convert: 'Convertir en agencia',
    confirmTitle: '¿Convertir en {name}?',
    confirmBody: 'Serás Dueño de la agencia y este CRM quedará como su cliente. Los demás usuarios del CRM no cambian.',
    converted: '{name} está lista',
    convertFailed: 'No pudimos convertir el CRM. Inténtalo de nuevo.',
    belongsToAgency: 'Este CRM pertenece a una agencia, así que no puede convertirse en una.',
  },
  {
    navSettings: 'Settings',
    title: 'Settings',
    description: 'CRM settings that only its admins can change.',
    convertTitle: 'Turn into an agency',
    convertBody: "Create an agency with this CRM as its first client. Then you can create CRMs for other clients. This can't be undone.",
    agencyName: 'Agency name',
    convert: 'Turn into an agency',
    confirmTitle: 'Turn into {name}?',
    confirmBody: "You'll own the agency and this CRM becomes its client. The other users of the CRM don't change.",
    converted: '{name} is ready',
    convertFailed: "We couldn't convert the CRM. Try again.",
    belongsToAgency: "This CRM belongs to an agency, so it can't become one.",
  },
)
