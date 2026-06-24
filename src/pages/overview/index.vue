<script setup lang="ts">
import { onPullDownRefresh } from '@dcloudio/uni-app'
import StatusBar from '../../components/StatusBar.vue'
import FarmPlotPicker from '../../components/FarmPlotPicker.vue'
import SensorSummaryCard from '../../components/SensorSummaryCard.vue'
import DeviceList from '../../components/DeviceList.vue'
import RealtimeEventList from '../../components/RealtimeEventList.vue'
import { useRealtimeEvents } from '../../composables/useRealtimeEvents'
import { useDashboardStore } from '../../stores/dashboard'
import { formatDateTime, formatNumber } from '../../utils/format'
import { labelMetric, labelUnit } from '../../utils/labels'

const store = useDashboardStore()
const { realtimeEvents, wsConnected } = useRealtimeEvents()

async function handleRefresh(): Promise<void> {
  await store.refreshAll()
  uni.stopPullDownRefresh()
}

onPullDownRefresh(() => {
  void handleRefresh()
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

    <view class="toolbar-row">
      <button class="button button--ghost" :disabled="store.refreshing" @tap="store.refreshAll()">
        {{ store.refreshing ? '刷新中…' : '刷新全部' }}
      </button>
    </view>

    <view v-if="store.loading" class="panel empty-state">
      <text class="empty-state__title">加载中…</text>
      <text>正在连接后端并读取演示数据。</text>
    </view>

    <template v-else>
      <FarmPlotPicker
        :farms="store.farms"
        :farm-plots="store.farmPlots"
        :farm-id="store.selectedFarmId"
        :plot-id="store.selectedPlotId"
        @farm-change="onFarmChange"
        @plot-change="onPlotChange"
      />

      <view class="panel panel--strong">
        <text class="panel__label">系统状态</text>
        <view class="health-row">
          <view>
            <text class="panel__big">{{ store.health?.status === 'ok' ? '运行正常' : '需要检查' }}</text>
            <text class="form-note">{{ store.health?.app ?? '慧田智测' }}</text>
          </view>
          <view
            class="status-dot"
            :class="store.health?.status === 'ok' ? 'status-dot--ok' : 'status-dot--bad'"
          />
        </view>
        <view class="compact-list">
          <view class="compact-list__row">
            <text class="compact-list__label">数据库</text>
            <text>{{ store.health?.database ?? '未知' }}</text>
          </view>
          <view class="compact-list__row">
            <text class="compact-list__label">MQTT</text>
            <text>{{ store.health?.mqtt ?? '未知' }}</text>
          </view>
          <view class="compact-list__row">
            <text class="compact-list__label">更新时间</text>
            <text>{{ formatDateTime(store.health?.timestamp) }}</text>
          </view>
        </view>
      </view>

      <view class="overview-kpi-grid">
        <view class="panel kpi-panel">
          <text class="panel__label">设备</text>
          <text class="panel__big">{{ store.onlineDevices.length }} / {{ store.devices.length }}</text>
          <text class="form-note">在线设备 / 设备总数</text>
          <view class="mini-progress">
            <view
              class="mini-progress__bar"
              :style="{
                width: store.devices.length ? `${(store.onlineDevices.length / store.devices.length) * 100}%` : '0%',
              }"
            />
          </view>
        </view>

        <view class="panel kpi-panel kpi-panel--sensor">
          <text class="panel__label">传感器</text>
          <text class="panel__big">
            <template v-if="store.firstSummary">
              {{ formatNumber(store.firstSummary.latest) }} {{ labelUnit(store.firstSummary.unit) }}
            </template>
            <template v-else>暂无</template>
          </text>
          <text class="form-note">
            {{ store.firstSummary ? labelMetric(store.firstSummary.metric) : '上报演示数据后显示' }}
          </text>
        </view>
      </view>

      <SensorSummaryCard
        :summaries="store.summaries"
        :action-busy="store.actionBusy"
        @send-risk="store.sendDemoTelemetry('risk')"
      />

      <DeviceList
        :devices="store.plotDevices"
        :selected-device-id="store.selectedDeviceId"
        @select="(id) => (store.selectedDeviceId = id)"
      />

      <view class="panel">
        <view class="section-heading">
          <view>
            <text class="panel__label">最新数据</text>
            <text class="section-heading__title">传感器记录</text>
          </view>
        </view>
        <view v-if="store.latestReadings.length === 0" class="empty-state">
          <text class="empty-state__title">暂无记录</text>
        </view>
        <view v-else>
          <view class="reading-row">
            <text>指标</text>
            <text>数值</text>
            <text>质量</text>
            <text>时间</text>
          </view>
          <view v-for="reading in store.latestReadings" :key="reading.id" class="reading-row">
            <text>{{ labelMetric(reading.metric) }}</text>
            <text>{{ formatNumber(reading.value) }} {{ labelUnit(reading.unit) }}</text>
            <text>{{ reading.quality }}</text>
            <text>{{ formatDateTime(reading.recorded_at) }}</text>
          </view>
        </view>
      </view>

      <RealtimeEventList :events="realtimeEvents" :ws-connected="wsConnected" />
    </template>
  </scroll-view>
</template>

<style scoped lang="scss">
.section-heading__title {
  display: block;
  font-size: 32rpx;
  font-weight: 800;
}

.empty-state__title {
  display: block;
  font-weight: 700;
  margin-bottom: 8rpx;
}

.overview-kpi-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28rpx;
  margin-bottom: 28rpx;
}

.kpi-panel {
  min-height: 210rpx;
  margin-bottom: 0;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 18rpx;
}

.kpi-panel--sensor {
  background: rgba(255, 255, 255, 0.96);
}
</style>
