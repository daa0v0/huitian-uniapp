<script setup lang="ts">
import { formatDateTime } from '../utils/format'
import type { RealtimeEvent } from '../utils/types'

defineProps<{
  events: RealtimeEvent[]
  wsConnected: boolean
}>()
</script>

<template>
  <view class="panel">
    <view class="section-heading">
      <view>
        <text class="panel__label">实时事件</text>
        <text class="section-heading__title">WebSocket</text>
      </view>
      <text class="badge" :class="wsConnected ? 'badge--ok' : 'badge--idle'">
        {{ wsConnected ? '已连接' : '未连接' }}
      </text>
    </view>
    <view v-if="events.length === 0" class="empty-state">
      <text class="empty-state__title">等待实时消息</text>
      <text>传感器上报、告警和命令状态变化会显示在这里。</text>
    </view>
    <view v-else>
      <view v-for="event in events" :key="`${event.event}-${event.receivedAt}`" class="event-row">
        <text class="event-row__name">{{ event.event }}</text>
        <text class="event-row__time">{{ formatDateTime(event.receivedAt) }}</text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.section-heading__title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
}

.empty-state__title {
  display: block;
  font-weight: 700;
  margin-bottom: 8rpx;
}

.event-row__name {
  display: block;
  font-weight: 700;
}

.event-row__time {
  font-size: 22rpx;
  color: #5c6b60;
}
</style>
