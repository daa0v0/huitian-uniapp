<script setup lang="ts">
import { labelDeviceType } from '../utils/labels'
import { relativeStatusTime } from '../utils/format'
import type { Device } from '../utils/types'

defineProps<{
  devices: Device[]
  selectedDeviceId: number | null
}>()

const emit = defineEmits<{
  select: [deviceId: number]
}>()
</script>

<template>
  <view class="panel">
    <view class="section-heading">
      <view>
        <text class="panel__label">设备列表</text>
        <text class="section-heading__title">现场设备</text>
      </view>
    </view>
    <view v-if="devices.length === 0" class="empty-state">
      <text class="empty-state__title">当前地块暂无设备</text>
      <text>请先在后端初始化演示数据。</text>
    </view>
    <view v-else>
      <view
        v-for="device in devices"
        :key="device.id"
        class="device-row"
        :class="{ 'is-selected': selectedDeviceId === device.id }"
        @tap="emit('select', device.id)"
      >
        <view class="status-dot" :class="device.is_online ? 'status-dot--ok' : 'status-dot--idle'" />
        <view class="device-row__main">
          <text class="device-row__name">{{ device.name }}</text>
          <text class="device-row__meta">{{ labelDeviceType(device.device_type) }} · {{ device.device_code }}</text>
        </view>
        <text class="device-row__time">{{ relativeStatusTime(device.last_seen_at) }}</text>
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

.device-row__main {
  flex: 1;
  min-width: 0;
}

.device-row__name {
  display: block;
  font-weight: 700;
}

.device-row__meta,
.device-row__time {
  font-size: 22rpx;
  color: #5c6b60;
}

.device-row__time {
  flex-shrink: 0;
  text-align: right;
  min-width: 7.5em;
}
</style>
