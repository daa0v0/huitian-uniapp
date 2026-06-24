const STORAGE_KEY = 'huitian_api_base_url'

export const DEFAULT_API_BASE = 'http://127.0.0.1:8000'

export function getApiBaseUrl(): string {
  const stored = uni.getStorageSync(STORAGE_KEY)
  if (typeof stored === 'string' && stored.trim()) {
    return stored.trim().replace(/\/$/, '')
  }
  return DEFAULT_API_BASE
}

export function getWsUrl(): string {
  const base = getApiBaseUrl()
  if (base.startsWith('https://')) {
    return `${base.replace(/^https/, 'wss')}/ws`
  }
  return `${base.replace(/^http/, 'ws')}/ws`
}

export function setApiBaseUrl(url: string): void {
  const normalized = url.trim().replace(/\/$/, '')
  uni.setStorageSync(STORAGE_KEY, normalized)
}

export function resetApiBaseUrl(): void {
  uni.removeStorageSync(STORAGE_KEY)
}
