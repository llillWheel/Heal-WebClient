/**
 * Bounded, insertion-ordered cache of object URLs, newest last.
 *
 * Object URLs are not garbage collected — they pin their blob until revoked,
 * so every created URL needs an owner that will revoke it. One instance per
 * viewer, cleared on unmount.
 *
 * Holds ENCODED bytes (a few hundred KB per page), not decoded bitmaps. The
 * decoded bitmap exists only while the <img> is mounted, which is why just the
 * current page renders: a decoded A4 scan at 300dpi is ~35 MB of memory.
 */
export class ObjectUrlCache {
  private readonly limit: number
  private readonly entries = new Map<string, string>()

  constructor(limit = 6) {
    this.limit = limit
  }

  get(key: string): string | undefined {
    const objectUrl = this.entries.get(key)
    if (objectUrl === undefined) return undefined

    this.entries.delete(key)
    this.entries.set(key, objectUrl)
    return objectUrl
  }

  /**
   * Returns whichever URL is now canonical. If a concurrent load already
   * stored one, the incoming duplicate is revoked and the existing returned —
   * otherwise the loser leaks and any caller holding it renders a dead URL.
   */
  set(key: string, objectUrl: string): string {
    const existing = this.entries.get(key)
    if (existing !== undefined) {
      URL.revokeObjectURL(objectUrl)
      return existing
    }

    this.entries.set(key, objectUrl)

    while (this.entries.size > this.limit) {
      const oldest = this.entries.keys().next()
      if (oldest.done) break
      this.revoke(oldest.value)
    }

    return objectUrl
  }

  revoke(key: string): void {
    const objectUrl = this.entries.get(key)
    if (objectUrl === undefined) return
    URL.revokeObjectURL(objectUrl)
    this.entries.delete(key)
  }

  clear(): void {
    for (const objectUrl of this.entries.values()) URL.revokeObjectURL(objectUrl)
    this.entries.clear()
  }
}
