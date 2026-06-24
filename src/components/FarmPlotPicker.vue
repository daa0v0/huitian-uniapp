<script setup lang="ts">
import type { Farm, Plot } from '../utils/types'

const props = defineProps<{
  farms: Farm[]
  farmPlots: Plot[]
  farmId: number | null
  plotId: number | null
}>()

const emit = defineEmits<{
  farmChange: [farmId: number | null]
  plotChange: [plotId: number | null]
}>()

function onFarmPick(event: { detail: { value: string | number } }): void {
  const index = Number(event.detail.value)
  const farm = props.farms[index]
  emit('farmChange', farm?.id ?? null)
}

function onPlotPick(event: { detail: { value: string | number } }): void {
  const index = Number(event.detail.value)
  const plot = props.farmPlots[index]
  emit('plotChange', plot?.id ?? null)
}

const farmIndex = () => Math.max(0, props.farms.findIndex((farm) => farm.id === props.farmId))
const plotIndex = () => Math.max(0, props.farmPlots.findIndex((plot) => plot.id === props.plotId))
const farmNames = () => props.farms.map((farm) => farm.name)
const plotNames = () => props.farmPlots.map((plot) => plot.name)
</script>

<template>
  <view class="panel">
    <text class="panel__label">当前农场</text>
    <view class="selector-grid">
      <view>
        <text class="form-label">农场</text>
        <picker :range="farmNames()" :value="farmIndex()" @change="onFarmPick">
          <view class="picker-value picker-value--select">
            <text>{{ farms[farmIndex()]?.name ?? '暂无农场' }}</text>
            <text class="picker-value__arrow">›</text>
          </view>
        </picker>
      </view>
      <view>
        <text class="form-label">地块</text>
        <picker :range="plotNames()" :value="plotIndex()" @change="onPlotPick">
          <view class="picker-value picker-value--select">
            <text>{{ farmPlots[plotIndex()]?.name ?? '暂无地块' }}</text>
            <text class="picker-value__arrow">›</text>
          </view>
        </picker>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.selector-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin-top: 20rpx;
}

.picker-value--select {
  justify-content: space-between;
  gap: 16rpx;
}

.picker-value__arrow {
  flex-shrink: 0;
  color: #9aa49f;
  font-size: 30rpx;
  line-height: 1;
}
</style>
