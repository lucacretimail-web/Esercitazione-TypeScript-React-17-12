const DATE_FORMAT = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long' })

// Da '2026-12-17T05:00:00Z' a «17 dicembre 2026»
export function formatDate(isoDate: string): string {
  return DATE_FORMAT.format(new Date(isoDate))
}
