const POLL_EVERY_MS = 100

export async function eventually<Result>(check: () => Promise<Result | null | undefined>, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const result = await check()
    if (result) return result
    await new Promise((resolve) => setTimeout(resolve, POLL_EVERY_MS))
  }
  throw new Error(`Nothing happened after ${timeoutMs} ms`)
}
