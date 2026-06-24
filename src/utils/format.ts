function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function formatNumber(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return '--'
  const fixed = value.toFixed(digits)
  return fixed.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1')
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '暂无'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '时间格式异常'
  return `${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function relativeStatusTime(value: string | null | undefined): string {
  if (!value) return '从未上报'
  const date = new Date(value)
  const diff = Date.now() - date.getTime()
  if (Number.isNaN(diff)) return '时间异常'
  const minutes = Math.max(0, Math.round(diff / 60000))
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} 小时前`
  return `${Math.round(hours / 24)} 天前`
}

export function resolveImageUrl(imagePath: string, apiBase: string): string {
  if (!imagePath) return ''
  if (/^https?:\/\//i.test(imagePath)) return imagePath
  const base = apiBase.replace(/\/$/, '')
  const path = imagePath.replace(/^\//, '')
  return `${base}/${path}`
}
