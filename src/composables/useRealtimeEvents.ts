import { ref } from 'vue'
import { getWsUrl } from '../services/config'
import type { RealtimeEvent } from '../utils/types'

const realtimeEvents = ref<RealtimeEvent[]>([])
const wsConnected = ref(false)

let refreshTimer: ReturnType<typeof setTimeout> | null = null
let refreshCallback: (() => void) | null = null
let socketOpen = false
let manualClose = false

function scheduleRefresh(): void {
  if (!refreshCallback) return
  if (refreshTimer) clearTimeout(refreshTimer)
  refreshTimer = setTimeout(() => {
    refreshCallback?.()
  }, 500)
}

function pushEvent(event: RealtimeEvent): void {
  realtimeEvents.value = [event, ...realtimeEvents.value].slice(0, 12)
}

function bindSocketHandlers(): void {
  uni.onSocketOpen(() => {
    socketOpen = true
    wsConnected.value = true
  })

  uni.onSocketMessage((res) => {
    try {
      const payload = JSON.parse(String(res.data)) as { event?: string; data?: Record<string, unknown> }
      pushEvent({
        event: payload.event ?? 'unknown',
        data: payload.data ?? {},
        receivedAt: new Date().toISOString(),
      })

      if (payload.event && payload.event !== 'system.connected') {
        scheduleRefresh()
      }
    } catch {
      pushEvent({
        event: 'message.unreadable',
        data: { message: '收到一条无法解析的实时消息' },
        receivedAt: new Date().toISOString(),
      })
    }
  })

  uni.onSocketClose(() => {
    socketOpen = false
    wsConnected.value = false
    if (!manualClose) {
      setTimeout(() => {
        if (!manualClose) {
          uni.connectSocket({
            url: getWsUrl(),
            fail: () => {
              wsConnected.value = false
            },
          })
        }
      }, 2000)
    }
  })

  uni.onSocketError(() => {
    wsConnected.value = false
  })
}

let handlersBound = false

export function useRealtimeEvents(onRefreshRequested?: () => void) {
  if (onRefreshRequested) {
    refreshCallback = onRefreshRequested
  }

  if (!handlersBound) {
    bindSocketHandlers()
    handlersBound = true
  }

  function connectWebSocket(): void {
    manualClose = false
    if (socketOpen) return

    uni.connectSocket({
      url: getWsUrl(),
      fail: () => {
        wsConnected.value = false
      },
    })
  }

  function closeWebSocket(): void {
    manualClose = true
    if (refreshTimer) {
      clearTimeout(refreshTimer)
      refreshTimer = null
    }
    if (socketOpen) {
      uni.closeSocket({})
    }
    wsConnected.value = false
  }

  function reconnectWebSocket(): void {
    manualClose = false
    if (socketOpen) return
    connectWebSocket()
  }

  return {
    realtimeEvents,
    wsConnected,
    connectWebSocket,
    closeWebSocket,
    reconnectWebSocket,
  }
}
