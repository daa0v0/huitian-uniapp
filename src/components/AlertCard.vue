<script setup lang="ts">
import { formatDateTime } from '../utils/format'
import { labelAlertStatus, labelSeverity } from '../utils/labels'
import type { Alert, AlertAction } from '../utils/types'

defineProps<{
  alerts: Alert[]
  actionBusy: boolean
}>()

const emit = defineEmits<{
  changeStatus: [alert: Alert, action: AlertAction]
}>()
</script>

<template>
  <view
    v-for="alert in alerts"
    :key="alert.id"
    class="alert-item"
    :class="`alert-item--${alert.severity}`"
  >
    <text class="badge">{{ labelSeverity(alert.severity) }}</text>
    <text class="alert-item__message">{{ alert.message }}</text>
    <text class="alert-item__meta">{{ labelAlertStatus(alert.status) }} · {{ formatDateTime(alert.created_at) }}</text>
    <view v-if="alert.status !== 'resolved'" class="row-actions">
      <button
        v-if="alert.status === 'open'"
        class="button button--ghost"
        :disabled="actionBusy"
        @tap="emit('changeStatus', alert, 'acknowledge')"
      >
        确认
      </button>
      <button class="button button--secondary" :disabled="actionBusy" @tap="emit('changeStatus', alert, 'resolve')">
        解决
      </button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.alert-item__message {
  display: block;
  font-weight: 700;
  margin: 8rpx 0;
}

.alert-item__meta {
  font-size: 22rpx;
  color: #5c6b60;
}
</style>
