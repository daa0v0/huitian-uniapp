<script setup lang="ts">
import { onHide, onLaunch, onShow } from '@dcloudio/uni-app'
import { useRealtimeEvents } from './composables/useRealtimeEvents'
import { useDashboardStore } from './stores/dashboard'

const store = useDashboardStore()
const realtime = useRealtimeEvents(() => {
  void store.refreshAll(true)
})

onLaunch(() => {
  void store.loadAll()
  realtime.connectWebSocket()
})

onShow(() => {
  realtime.reconnectWebSocket()
})

onHide(() => {
  realtime.closeWebSocket()
})
</script>

<style lang="scss">
@import './styles/uni.scss';
</style>
