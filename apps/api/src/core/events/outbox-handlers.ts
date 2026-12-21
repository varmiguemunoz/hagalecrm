type OutboxHandler = (payload: unknown, eventId: string) => Promise<void>

export class OutboxHandlers {
  private readonly handlers = new Map<string, OutboxHandler[]>()

  on<Payload>(type: string, handler: (payload: Payload, eventId: string) => Promise<void>) {
    const registered = this.handlers.get(type) ?? []
    this.handlers.set(type, [...registered, handler as OutboxHandler])
  }

  find(type: string): OutboxHandler | undefined {
    const registered = this.handlers.get(type)
    if (!registered) return undefined
    return (payload, eventId) => runAll(registered, payload, eventId)
  }
}

async function runAll(handlers: OutboxHandler[], payload: unknown, eventId: string) {
  const failures: unknown[] = []
  for (const handler of handlers) {
    try {
      await handler(payload, eventId)
    } catch (error) {
      failures.push(error)
    }
  }
  if (failures.length > 0) throw failures[0]
}
