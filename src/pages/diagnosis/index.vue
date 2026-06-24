<script setup lang="ts">
import { onPullDownRefresh } from '@dcloudio/uni-app'
import StatusBar from '../../components/StatusBar.vue'
import FarmPlotPicker from '../../components/FarmPlotPicker.vue'
import BackendSettings from '../../components/BackendSettings.vue'
import { getApiBaseForAssets } from '../../services/api'
import { useRealtimeEvents } from '../../composables/useRealtimeEvents'
import { useDashboardStore } from '../../stores/dashboard'
import { formatDateTime, resolveImageUrl } from '../../utils/format'

const store = useDashboardStore()
const { wsConnected } = useRealtimeEvents()

onPullDownRefresh(() => {
  void store.refreshAll().finally(() => uni.stopPullDownRefresh())
})

function onFarmChange(farmId: number | null): void {
  store.selectedFarmId = farmId
  void store.onFarmChange()
}

function onPlotChange(plotId: number | null): void {
  store.selectedPlotId = plotId
  void store.onPlotChange()
}

function imageUrl(path: string): string {
  return resolveImageUrl(path, getApiBaseForAssets())
}
</script>

<template>
  <scroll-view scroll-y class="page-shell">
    <StatusBar
      :system-status-label="store.systemStatusLabel"
      :field-risk-label="store.fieldRiskLabel"
      :ws-connected="wsConnected"
      :active-alert-count="store.activeAlerts.length"
      :critical-alert-count="store.criticalAlerts.length"
    />

    <view v-if="store.errorMessage" class="toast-error" @tap="store.clearError">{{ store.errorMessage }}</view>
    <view v-if="store.successMessage" class="toast-success">{{ store.successMessage }}</view>

    <FarmPlotPicker
      :farms="store.farms"
      :farm-plots="store.farmPlots"
      :farm-id="store.selectedFarmId"
      :plot-id="store.selectedPlotId"
      @farm-change="onFarmChange"
      @plot-change="onPlotChange"
    />

    <view class="panel">
      <view class="section-heading">
        <view>
          <text class="panel__label">诊断</text>
          <text class="section-heading__title">图片演示诊断</text>
        </view>
      </view>
      <view class="form-stack">
        <button class="button button--ghost" @tap="store.chooseDiagnosisImage">选择作物图片</button>
        <image
          v-if="store.diagnosisImagePath"
          class="preview-image"
          :src="store.diagnosisImagePath"
          mode="aspectFit"
        />
        <button class="button button--primary" :disabled="!store.canUploadDiagnosis" @tap="store.uploadDiagnosis">
          {{ store.diagnosisBusy ? '上传中…' : '上传诊断图片' }}
        </button>
        <text class="form-note">当前后端返回的是演示诊断结果，不是真实 AI 判断。</text>
      </view>
    </view>

    <view class="panel">
      <text class="panel__label">记录</text>
      <view v-if="store.latestDiagnoses.length === 0" class="empty-state">
        <text class="empty-state__title">暂无诊断记录</text>
      </view>
      <view v-else>
        <view v-for="record in store.latestDiagnoses" :key="record.id" class="diagnosis-row">
          <text class="diagnosis-row__title">{{ record.health_status }}</text>
          <text class="diagnosis-row__meta">
            {{ record.crop_type }} · {{ record.growth_stage }} · {{ formatDateTime(record.created_at) }}
          </text>
          <text class="diagnosis-row__text">{{ record.result_text }}</text>
          <image
            v-if="record.image_path"
            class="preview-image"
            :src="imageUrl(record.image_path)"
            mode="aspectFit"
          />
        </view>
      </view>
    </view>

    <BackendSettings />
  </scroll-view>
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

.diagnosis-row__title {
  display: block;
  font-weight: 700;
}

.diagnosis-row__meta {
  display: block;
  font-size: 22rpx;
  color: #5c6b60;
  margin: 8rpx 0;
}

.diagnosis-row__text {
  display: block;
  margin-bottom: 12rpx;
}
</style>
