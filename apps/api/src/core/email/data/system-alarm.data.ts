interface SystemAlarmData {
  summary: string
  detail: string
  link: string
}

function systemAlarmContent({ summary, detail }: SystemAlarmData) {
  return {
    subject: `Alarma: ${summary}`,
    intro: summary,
    detail,
    action: 'Revisar en HágaleCRM',
    footer: 'Recibes esta alarma porque tu email está en ALERT_EMAILS de HágaleCRM.',
  }
}

export { type SystemAlarmData, systemAlarmContent }
