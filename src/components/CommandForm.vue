<script setup lang="ts">
import { computed } from 'vue'
import { commandLabels, labelCommand, labelCommandStatus } from '../utils/labels'
import type { CommandType, Device, DeviceCommand } from '../utils/types'

const props = defineProps<{
  devices: Device[]
  commands: DeviceCommand[]
  commandDeviceId: number | null
  commandType: CommandType
  commandDuration: number
  canSubmit: boolean
  actionBusy: boolean
}>()

const emit = defineEmits<{
  'update:commandDeviceId': [value: number | null]
  'update:commandType': [value: CommandType]
  'update:commandDuration': [value: number]
  submit: []
}>()

const deviceNames = computed(() => props.devices.map((device) => device.name))
const commandTypeList = computed(() => Object.keys(commandLabels) as CommandType[])
const commandTypeLabels = computed(() => commandTypeList.value.map((type) => commandLabels[type]))

const deviceIndex = computed(() =>
  Math.max(0, props.devices.findIndex((device) => device.id === props.commandDeviceId)),
)
const commandTypeIndex = computed(() => Math.max(0, commandTypeList.value.indexOf(props.commandType)))

const selectedCommandDevice = computed(
  () => props.devices.find((device) => device.id === props.commandDeviceId) ?? null,
)

function onDevicePick(event: { detail: { value: string | number } }): void {
  const index = Number(event.detail.value)
  emit('update:commandDeviceId', props.devices[index]?.id ?? null)
}

function onCommandTypePick(event: { detail: { value: string | number } }): void {
  const index = Number(event.detail.value)
  emit('update:commandType', commandTypeList.value[index] ?? 'pump_on')
}

function onDurationInput(event: unknown): void {
  const payload = event as { detail?: { value?: string } }
  emit('update:commandDuration', Number(payload.detail?.value) || 30)
}
</script>

<template>
  <view class="panel">
    <view class="section-heading">
      <view>
        <text class="panel__label">控制</text>
        <text class="section-heading__title">设备命令</text>
      </view>
    </view>
    <view class="form-stack">
      <view>
        <text class="form-label">设备</text>
        <picker :range="deviceNames" :value="deviceIndex" @change="onDevicePick">
          <view class="picker-value">{{ devices[deviceIndex]?.name ?? '请选择设备' }}</view>
        </picker>
      </view>
      <view>
        <text class="form-label">命令</text>
        <picker :range="commandTypeLabels" :value="commandTypeIndex" @change="onCommandTypePick">
          <view class="picker-value">{{ commandTypeLabels[commandTypeIndex] }}</view>
        </picker>
      </view>
      <view v-if="commandType === 'pump_on' || commandType === 'light_on'">
        <text class="form-label">持续时间，秒</text>
        <input
          class="form-input"
          type="number"
          :value="String(commandDuration)"
          @input="onDurationInput"
        />
      </view>
      <button class="button button--primary" :disabled="!canSubmit" @tap="emit('submit')">
        {{ actionBusy ? '发送中…' : '创建命令' }}
      </button>
      <text class="form-note">
        {{ selectedCommandDevice ? `将发送到 ${selectedCommandDevice.device_code}` : '请选择设备' }}
      </text>
    </view>
    <view class="command-list">
      <view v-for="command in commands" :key="command.id" class="command-row">
        <text>{{ labelCommand(command.command_type) }}</text>
        <text>{{ labelCommandStatus(command.status) }}</text>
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
</style>
