import { getApiBaseUrl } from './config'
import type {
  Alert,
  CommandType,
  Device,
  DeviceCommand,
  DiagnosisRecord,
  Farm,
  HealthResponse,
  Plot,
  PlotMetricSummary,
  SensorReading,
  TelemetryIngestResponse,
  TelemetryPayload,
} from '../utils/types'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function buildQuery(params: Record<string, string | number | boolean | null | undefined>): string {
  const pairs: string[] = []
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    }
  })
  return pairs.length ? `?${pairs.join('&')}` : ''
}

type RequestOptions = {
  method?: UniApp.RequestOptions['method']
  data?: unknown
  header?: Record<string, string>
}

function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const apiBase = getApiBaseUrl()
  const method = options.method ?? 'GET'
  const header: Record<string, string> = {
    Accept: 'application/json',
    ...options.header,
  }

  if (method !== 'GET' && options.data !== undefined && !header['Content-Type']) {
    header['Content-Type'] = 'application/json'
  }

  return new Promise((resolve, reject) => {
    uni.request({
      url: `${apiBase}${path}`,
      method,
      data: options.data as UniApp.RequestOptions['data'],
      header,
      success: (res) => {
        const status = res.statusCode ?? 0
        if (status >= 200 && status < 300) {
          if (status === 204) {
            resolve(undefined as T)
            return
          }
          resolve(res.data as T)
          return
        }

        let message = `请求失败，HTTP ${status}`
        const body = res.data as { detail?: string } | string | undefined
        if (body && typeof body === 'object' && typeof body.detail === 'string') {
          message = body.detail
        }
        reject(new ApiError(message, status))
      },
      fail: (error) => {
        reject(new ApiError(error.errMsg || '网络请求失败，请检查后端地址与网络连接。', 0))
      },
    })
  })
}

export function getApiBaseForAssets(): string {
  return getApiBaseUrl()
}

export const api = {
  health: () => request<HealthResponse>('/api/v1/health'),
  farms: () => request<Farm[]>('/api/v1/farms'),
  plots: (farmId?: number) => request<Plot[]>(`/api/v1/plots${buildQuery({ farm_id: farmId })}`),
  devices: (plotId?: number) => request<Device[]>(`/api/v1/devices${buildQuery({ plot_id: plotId })}`),
  telemetry: (params: { plotId?: number; deviceId?: number; limit?: number }) =>
    request<SensorReading[]>(
      `/api/v1/telemetry${buildQuery({
        plot_id: params.plotId,
        device_id: params.deviceId,
        limit: params.limit ?? 80,
      })}`,
    ),
  summary: (plotId: number) => request<PlotMetricSummary[]>(`/api/v1/telemetry/summary/${plotId}`),
  alerts: () => request<Alert[]>('/api/v1/alerts'),
  acknowledgeAlert: (alertId: number) => request<Alert>(`/api/v1/alerts/${alertId}/acknowledge`, { method: 'POST' }),
  resolveAlert: (alertId: number) => request<Alert>(`/api/v1/alerts/${alertId}/resolve`, { method: 'POST' }),
  commands: () => request<DeviceCommand[]>('/api/v1/commands'),
  createCommand: (payload: { device_id: number; command_type: CommandType; parameters: Record<string, unknown> }) =>
    request<DeviceCommand>('/api/v1/commands', {
      method: 'POST',
      data: payload,
    }),
  diagnoses: (plotId?: number) => request<DiagnosisRecord[]>(`/api/v1/diagnosis${buildQuery({ plot_id: plotId })}`),
  uploadDiagnosis: (plotId: number, filePath: string) =>
    new Promise<DiagnosisRecord>((resolve, reject) => {
      uni.uploadFile({
        url: `${getApiBaseUrl()}/api/v1/diagnosis`,
        filePath,
        name: 'image',
        formData: {
          plot_id: String(plotId),
        },
        success: (res) => {
          const status = res.statusCode ?? 0
          if (status >= 200 && status < 300) {
            try {
              resolve(JSON.parse(res.data) as DiagnosisRecord)
            } catch {
              reject(new ApiError('上传成功但响应解析失败。', status))
            }
            return
          }

          let message = `上传失败，HTTP ${status}`
          try {
            const body = JSON.parse(res.data) as { detail?: string }
            if (typeof body.detail === 'string') message = body.detail
          } catch {
            // ignore parse error
          }
          reject(new ApiError(message, status))
        },
        fail: (error) => {
          reject(new ApiError(error.errMsg || '上传诊断图片失败。', 0))
        },
      })
    }),
  postTelemetry: (payload: TelemetryPayload) =>
    request<TelemetryIngestResponse>('/api/v1/telemetry', {
      method: 'POST',
      data: payload,
    }),
}
