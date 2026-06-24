<script setup lang="ts">
import { formatNumber } from '../utils/format'
import { labelMetric, labelUnit } from '../utils/labels'
import type { PlotMetricSummary } from '../utils/types'

defineProps<{
  summaries: PlotMetricSummary[]
  actionBusy: boolean
}>()

defineEmits<{
  sendRisk: []
}>()
</script>

<template>
  <view class="panel">
    <view class="section-heading">
      <view>
        <text class="panel__label">传感器汇总</text>
        <text class="section-heading__title">地块环境指标</text>
      </view>
      <button class="button button--secondary section-heading__action" :disabled="actionBusy" @tap="$emit('sendRisk')">上报告警数据</button>
    </view>
    <view v-if="summaries.length === 0" class="empty-state">
      <text class="empty-state__title">还没有传感器数据</text>
      <text>可在控制页点击“上报正常数据”。</text>
    </view>
    <view v-else class="metric-grid">
      <view v-for="summary in summaries" :key="summary.metric" class="metric-card">
        <text>{{ labelMetric(summary.metric) }}</text>
        <text class="metric-card__value">{{ formatNumber(summary.latest) }} {{ labelUnit(summary.unit) }}</text>
        <text class="metric-card__meta">
          均值 {{ formatNumber(summary.average) }}，范围 {{ formatNumber(summary.minimum) }} 到
          {{ formatNumber(summary.maximum) }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.section-heading {
  align-items: center;
}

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

.metric-card__value {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  margin: 8rpx 0;
}

.metric-card__meta {
  font-size: 22rpx;
  color: #5c6b60;
}

.section-heading__action {
  margin-left: auto;
  min-width: 250rpx;
  margin-right: -4rpx;
}
</style>
