<script setup lang="ts">
import { ref } from 'vue'
import { DEFAULT_API_BASE, getApiBaseUrl, resetApiBaseUrl, setApiBaseUrl } from '../services/config'

const apiBaseInput = ref(getApiBaseUrl())

function saveApiBase(): void {
  setApiBaseUrl(apiBaseInput.value)
  uni.showToast({ title: '后端地址已保存', icon: 'success' })
}

function resetApiBase(): void {
  resetApiBaseUrl()
  apiBaseInput.value = DEFAULT_API_BASE
  uni.showToast({ title: '已恢复默认地址', icon: 'none' })
}
</script>

<template>
  <view class="panel settings-card">
    <text class="panel__label">连接设置</text>
    <text class="section-heading__title">后端 API 地址</text>
    <view class="form-stack">
      <input v-model="apiBaseInput" class="form-input" placeholder="http://192.168.x.x:8000" />
      <view class="row-actions">
        <button class="button button--primary" @tap="saveApiBase">保存</button>
        <button class="button button--ghost" @tap="resetApiBase">恢复默认</button>
      </view>
      <text class="form-note">
        Android 模拟器可用 http://10.0.2.2:8000；真机请填电脑局域网 IP。修改后请下拉刷新或重启 App。
      </text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.section-heading__title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 16rpx;
}
</style>
