import { createContext, useContext } from "react"
import { DEFAULT_LOCALE, dictionaries, interpolate } from "@/i18n/dictionary"
import type { Dictionary } from "@/i18n/en"

type TranslationContextValue = {
  locale: string
  dictionary: Dictionary
}

export const TranslationContext = createContext<TranslationContextValue>({
  locale: DEFAULT_LOCALE,
  dictionary: dictionaries[DEFAULT_LOCALE],
})

/**
 * Returns the dictionary itself rather than a `t("a.b.c")` string accessor.
 * Components then write `copy.sheet.options`, which the type checker verifies
 * — a mistyped key is a build error, not a string rendered raw to a pharmacist.
 */
export function useCopy(): Dictionary {
  return useContext(TranslationContext).dictionary
}

export function useLocale(): string {
  return useContext(TranslationContext).locale
}

export { interpolate }
