import { en } from "@/i18n/en"
import type { Dictionary } from "@/i18n/en"

/**
 * Any additional locale must satisfy `Dictionary`, so adding a key to `en`
 * fails the build for every other locale until it is translated. That is the
 * whole reason for a nested const object rather than flat string keys.
 */
export const dictionaries: Record<string, Dictionary> = {
  en,
}

export const DEFAULT_LOCALE = "en"

/** Substitutes {{named}} placeholders. Deliberately minimal — no plural rules,
 *  no date formatting (that's `Intl`, see `lib/format.ts`). When copy starts
 *  needing genders or plural categories, graduate to a real library rather
 *  than growing this. */
export function interpolate(
  template: string,
  values: Record<string, string | number> = {}
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  )
}
