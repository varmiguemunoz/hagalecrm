export class Breaker {
  private broken = false

  break() {
    this.broken = true
  }

  fix() {
    this.broken = false
  }

  check() {
    if (this.broken) throw new Error('storage is down')
  }
}
