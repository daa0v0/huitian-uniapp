<script setup lang="ts">
defineProps<{
  systemStatusLabel: string
  fieldRiskLabel: string
  wsConnected: boolean
  activeAlertCount: number
  criticalAlertCount: number
}>()
</script>

<template>
  <view class="panel panel--strong status-bar">
    <view class="status-bar__top">
      <view class="status-bar__identity">
        <text class="status-bar__eyebrow">HUITIAN FIELD OS</text>
        <text class="status-bar__title">番茄智慧种植监测</text>
        <text class="status-bar__subtitle">连接状态、风险与作物环境一屏掌握</text>
      </view>
      <view class="status-bar__badges">
        <view class="ws-status" :class="wsConnected ? 'ws-status--ok' : 'ws-status--idle'">
          <text class="ws-status__text">{{ wsConnected ? 'WS已连接' : 'WS未连接' }}</text>
          <view class="ws-status__dot" />
        </view>
      </view>
    </view>
    <view class="status-bar__meta">
      <view class="status-bar__meta-card">
        <text>系统</text>
        <strong>{{ systemStatusLabel }}</strong>
      </view>
      <view class="status-bar__meta-card">
        <text>风险</text>
        <strong>{{ fieldRiskLabel }}</strong>
      </view>
      <view class="status-bar__meta-card">
        <text>告警</text>
        <strong>{{ activeAlertCount > 0 ? `待处理 ${activeAlertCount} · 严重 ${criticalAlertCount}` : '暂无待处理' }}</strong>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.status-bar {
  padding: 34rpx 30rpx;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(16px) saturate(120%);
  -webkit-backdrop-filter: blur(16px) saturate(120%);
}

.status-bar__top {
  display: flex;
  justify-content: space-between;
  gap: 18rpx;
}

.status-bar__identity {
  flex: 1;
}

.status-bar__eyebrow {
  display: block;
  font-size: 20rpx;
  font-weight: 800;
  letter-spacing: 0.2em;
  color: #6f7a74;
  margin-bottom: 10rpx;
  text-transform: uppercase;
}

.status-bar__title {
  display: block;
  font-size: 46rpx;
  line-height: 1.08;
  font-weight: 900;
  letter-spacing: -0.05em;
  color: #101514;
}

.status-bar__subtitle {
  display: block;
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #3f4a45;
}

.status-bar__badges {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8rpx;
}

.ws-status {
  display: inline-flex;
  align-items: center;
  gap: 10rpx;
  padding: 0;
}

.ws-status__text {
  font-size: 28rpx;
  font-weight: 800;
  color: #101514;
}

.ws-status__dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #c0392b;
  box-shadow: 0 0 0 4rpx rgba(192, 57, 43, 0.12);
}

.ws-status--ok .ws-status__dot {
  background: #2d6a4f;
  box-shadow: 0 0 0 4rpx rgba(45, 106, 79, 0.14);
}

.status-bar__meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12rpx;
  margin-top: 26rpx;
}

.status-bar__meta-card {
  padding: 18rpx;
  border-radius: 22rpx;
  background: rgba(248, 250, 247, 0.96);
  border: 1rpx solid rgba(213, 221, 215, 0.9);
  box-shadow: inset 0 1rpx 0 rgba(255, 255, 255, 0.72);
}

.status-bar__meta-card:last-child {
  grid-column: 1 / -1;
}

.status-bar__meta-card text {
  display: block;
  font-size: 22rpx;
  color: #7b867f;
}

.status-bar__meta-card strong {
  display: block;
  margin-top: 4rpx;
  font-size: 28rpx;
  color: #101514;
}
</style>
