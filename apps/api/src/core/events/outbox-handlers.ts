type OutboxHandler = (payload: unknown, eventId: string) => Promise<void>

export class OutboxHandlers {
  private readonly handlers = new Map<string, OutboxHandler>()

  on<Payload>(type: string, handler: (payload: Payload, eventId: string) => Promise<void>) {
    this.handlers.set(type, handler as OutboxHandler)
  }

  find(type: string) {
    return this.handlers.get(type)
  }
}
