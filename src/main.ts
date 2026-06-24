import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

function ensureIntlDateTimeFormat(): void {
  const globalScope = globalThis as typeof globalThis & {
    Intl?: {
      DateTimeFormat?: typeof Intl.DateTimeFormat
    } & Record<string, unknown>
  }

  if (typeof globalScope.Intl !== 'undefined' && typeof globalScope.Intl.DateTimeFormat === 'function') {
    return
  }

  class SimpleDateTimeFormat {
    format(value?: Date | number): string {
      const date = value instanceof Date ? value : new Date(value ?? Date.now())
      if (Number.isNaN(date.getTime())) return ''
      const pad = (input: number) => String(input).padStart(2, '0')
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
    }
  }

  globalScope.Intl = {
    DateTimeFormat: SimpleDateTimeFormat as unknown as typeof Intl.DateTimeFormat,
  } as typeof globalThis.Intl
}

ensureIntlDateTimeFormat()

export function createApp() {
  const app = createSSRApp(App)
  app.use(createPinia())
  return {
    app,
  }
}
