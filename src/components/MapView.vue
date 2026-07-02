/**
 * 地图视图组件
 * 负责渲染 Leaflet 地图容器并初始化地图实例
 * 处理地图加载中、加载失败等状态展示
 *
 * 关键设计：
 * - Leaflet 容器（#osm-map）和覆盖层（loading/error）是兄弟元素
 * - 覆盖层在 Leaflet 容器**之外**，避免 z-index 混乱
 * - 容器元素必须保持有真实尺寸（w-full h-full），否则 Leaflet 不会渲染
 */
<template>
  <div class="relative w-full h-full overflow-hidden bg-slate-100 dark:bg-slate-900">
    <!-- Leaflet 地图容器（必须保留 ID） -->
    <div
      id="osm-map"
      class="absolute inset-0 z-10 bg-slate-100 dark:bg-slate-900"
    ></div>

    <!-- 加载中状态覆盖层 -->
    <div
      v-if="!mapStore.mapReady && !mapStore.mapError"
      class="absolute inset-0 z-20 flex items-center justify-center bg-slate-100 dark:bg-slate-900 pointer-events-none"
    >
      <div class="flex flex-col items-center gap-4">
        <div class="relative">
          <div class="w-12 h-12 rounded-full border-4 border-brand-200 dark:border-brand-800 animate-spin border-t-brand-600"></div>
        </div>
        <p class="text-sm text-slate-500 dark:text-slate-400 font-medium">
          地图加载中...
        </p>
      </div>
    </div>

    <!-- 加载失败状态覆盖层 -->
    <div
      v-if="mapStore.mapError"
      class="absolute inset-0 z-20 flex items-center justify-center bg-slate-100 dark:bg-slate-900"
    >
      <div class="flex flex-col items-center gap-4 p-8 text-center max-w-md">
        <svg class="w-16 h-16 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
            d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="text-base text-slate-700 dark:text-slate-300 font-semibold">
          {{ mapStore.mapError || $t('errors.mapLoad') }}
        </p>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          请检查网络连接后重试
        </p>
        <button
          @click="retryLoad"
          class="pointer-events-auto px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold transition-colors duration-200"
        >
          重试
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * MapView - 地图视图组件
 *
 * 职责：
 * 1. 提供 Leaflet 地图容器的 DOM 元素
 * 2. 在组件挂载时初始化地图
 * 3. 在组件卸载时销毁地图，防止内存泄漏
 * 4. 展示加载中/加载失败的覆盖层
 */
import { onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useMapStore } from '@/stores/map'

// --- Store ---
const mapStore = useMapStore()

// --- 方法 ---

/**
 * 重试加载地图
 * 先销毁现有实例，然后重新初始化
 */
function retryLoad() {
  mapStore.destroyMap()
  mapStore.mapError = null
  nextTick(() => {
    mapStore.initMap('osm-map')
  })
}

// --- 监听主题变化，重新计算地图尺寸 ---
// 暗色/亮色切换可能导致容器尺寸变化，需要让 Leaflet 重新计算
watch(
  () => document.documentElement.classList.contains('dark'),
  () => {
    if (mapStore.mapInstance) {
      // 主题切换后强制 Leaflet 重新计算尺寸，避免瓦片错位
      setTimeout(() => {
        mapStore.mapInstance?.invalidateSize()
      }, 50)
    }
  }
)

// --- 生命周期 ---

onMounted(() => {
  // 使用 nextTick 确保 DOM 完全渲染后再初始化地图
  nextTick(() => {
    mapStore.initMap('osm-map')
  })
})

onUnmounted(() => {
  // 组件卸载时销毁地图，释放资源
  mapStore.destroyMap()
})
</script>

<style>
/**
 * Leaflet 样式覆盖
 * 与应用的亮色/暗色主题集成
 */

/* 地图容器背景色 */
.leaflet-container {
  font-family: inherit;
  background: #f1f5f9 !important;
  outline: none;
}

.dark .leaflet-container {
  background: #0f172a !important;
}

/* 版权信息样式 */
.leaflet-control-attribution {
  font-size: 11px !important;
  line-height: 1.4;
  background: rgba(255, 255, 255, 0.92) !important;
  backdrop-filter: blur(8px);
  padding: 3px 8px !important;
  border-radius: 6px !important;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08) !important;
}

.dark .leaflet-control-attribution {
  background: rgba(15, 23, 42, 0.92) !important;
  color: #94a3b8 !important;
}

.dark .leaflet-control-attribution a {
  color: #7dd3fc !important;
}

.leaflet-control-attribution a {
  color: #0f766e;
  text-decoration: none;
}

.leaflet-control-attribution a:hover {
  text-decoration: underline;
}

/* 缩放控件样式 */
.leaflet-control-zoom {
  border: none !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
}

.leaflet-control-zoom a {
  border-radius: 10px !important;
  width: 36px !important;
  height: 36px !important;
  line-height: 36px !important;
  background: rgba(255, 255, 255, 0.95) !important;
  backdrop-filter: blur(8px);
  color: #475569 !important;
  border: 1px solid rgba(0, 0, 0, 0.05) !important;
  transition: all 0.15s ease;
  font-size: 18px !important;
  font-weight: bold !important;
  margin-bottom: 6px !important;
}

.leaflet-control-zoom a:hover {
  background: #f8fafc !important;
  color: #0f766e !important;
}

.leaflet-control-zoom a:first-child {
  border-radius: 10px 10px 0 0 !important;
}

.leaflet-control-zoom a:last-child {
  border-radius: 0 0 10px 10px !important;
}

.dark .leaflet-control-zoom a {
  background: rgba(30, 41, 59, 0.95) !important;
  color: #e2e8f0 !important;
  border-color: rgba(255, 255, 255, 0.1) !important;
}

.dark .leaflet-control-zoom a:hover {
  background: rgba(51, 65, 85, 0.95) !important;
  color: #5eead4 !important;
}

/* 比例尺控件样式 */
.leaflet-control-scale-line {
  background: rgba(255, 255, 255, 0.92) !important;
  backdrop-filter: blur(8px);
  border-radius: 4px !important;
  padding: 3px 6px !important;
  font-size: 11px !important;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08) !important;
}

.dark .leaflet-control-scale-line {
  background: rgba(15, 23, 42, 0.92) !important;
  color: #94a3b8 !important;
  border-color: #334155 !important;
}

/* 自定义地图标记样式 */
.custom-marker {
  background: transparent !important;
  border: none !important;
}

.marker-pin {
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
  transition: transform 0.2s ease;
  cursor: pointer;
}

.marker-pin:hover {
  transform: scale(1.15);
}

/* 自定义弹窗样式 */
.custom-popup .leaflet-popup-content-wrapper {
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
  padding: 4px;
}

.custom-popup .leaflet-popup-content {
  margin: 8px 12px;
  font-size: 14px;
  line-height: 1.5;
}

.dark .custom-popup .leaflet-popup-content-wrapper {
  background: #1e293b;
  color: #e2e8f0;
}

.dark .custom-popup .leaflet-popup-tip {
  background: #1e293b;
}
</style>
