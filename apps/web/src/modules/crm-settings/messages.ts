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
    dangerTitle: 'Zona de peligro',
    dangerBody:
      'Eliminar el CRM borra sus leads, pipeline, actividad, captura y avisos, y quita el acceso a todo su equipo. Las cuentas de las personas siguen existiendo. No se puede deshacer.',
    deleteCrm: 'Eliminar CRM',
    deleteTitle: '¿Eliminar {name}?',
    deleteBody: 'Se borra toda su información. Si no tienes otro espacio, se cierra tu sesión. No se puede deshacer.',
    downloadBeforeDeleteBody:
      'Se borra toda su información. Si no tienes otro espacio, se cierra tu sesión. ¿Quieres descargar primero todos sus leads en un CSV?',
    downloadAndDelete: 'Sí, descargar y eliminar',
    deleteWithoutDownload: 'No, eliminar sin descargar',
    deleteFailed: 'No pudimos eliminar el CRM. Inténtalo de nuevo.',
    deleted: '{name} fue eliminado',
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
    dangerTitle: 'Danger zone',
    dangerBody:
      "Deleting the CRM erases its leads, pipeline, activity, capture and notices, and removes its whole team's access. People's accounts stay. This can't be undone.",
    deleteCrm: 'Delete CRM',
    deleteTitle: 'Delete {name}?',
    deleteBody: "All of its data is erased. If you have no other space, you are signed out. This can't be undone.",
    downloadBeforeDeleteBody:
      'All of its data is erased. If you have no other space, you are signed out. Do you want to download all of its leads as a CSV first?',
    downloadAndDelete: 'Yes, download and delete',
    deleteWithoutDownload: 'No, delete without downloading',
    deleteFailed: "We couldn't delete the CRM. Try again.",
    deleted: '{name} was deleted',
  },
)
