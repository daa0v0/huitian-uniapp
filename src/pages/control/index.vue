<script setup lang="ts">
import { onPullDownRefresh } from '@dcloudio/uni-app'
import StatusBar from '../../components/StatusBar.vue'
import FarmPlotPicker from '../../components/FarmPlotPicker.vue'
import CommandForm from '../../components/CommandForm.vue'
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
      <text class="panel__label">演示</text>
      <text class="section-heading__title">遥测数据上报</text>
      <view class="row-actions">
        <button class="button button--ghost" :disabled="store.actionBusy" @tap="store.sendDemoTelemetry('normal')">
          上报正常数据
        </button>
        <button class="button button--secondary" :disabled="store.actionBusy" @tap="store.sendDemoTelemetry('risk')">
          上报告警数据
        </button>
      </view>
      <text class="form-note">演示上报会使用当前选中设备，并可能触发阈值告警。</text>
    </view>

    <CommandForm
      :devices="store.plotDevices"
      :commands="store.latestCommands"
      :command-device-id="store.commandDeviceId"
      :command-type="store.commandType"
      :command-duration="store.commandDuration"
      :can-submit="store.canSubmitCommand"
      :action-busy="store.actionBusy"
      @update:command-device-id="(value) => (store.commandDeviceId = value)"
      @update:command-type="(value) => (store.commandType = value)"
      @update:command-duration="(value) => (store.commandDuration = value)"
      @submit="store.submitCommand"
    />
  </scroll-view>
</template>

<style scoped lang="scss">
.section-heading__title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 16rpx;
}
</style>
