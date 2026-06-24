<script setup lang="ts">
import { onPullDownRefresh } from '@dcloudio/uni-app'
import StatusBar from '../../components/StatusBar.vue'
import FarmPlotPicker from '../../components/FarmPlotPicker.vue'
import AlertCard from '../../components/AlertCard.vue'
import { useRealtimeEvents } from '../../composables/useRealtimeEvents'
import { useDashboardStore } from '../../stores/dashboard'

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
          <text class="panel__label">告警</text>
          <text class="section-heading__title">处理队列</text>
        </view>
        <text class="badge" :class="store.activeAlerts.length > 0 ? 'badge--warning' : 'badge--ok'">
          {{ store.activeAlerts.length }} 待处理
        </text>
      </view>

      <view v-if="store.sortedAlerts.length === 0" class="empty-state">
        <text class="empty-state__title">暂无告警</text>
        <text>上报告警数据后，这里会出现需要确认或解决的记录。</text>
      </view>
      <AlertCard
        v-else
        :alerts="store.sortedAlerts"
        :action-busy="store.actionBusy"
        @change-status="store.changeAlertStatus"
      />
    </view>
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
</style>
