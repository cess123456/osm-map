<!--
  App.vue - 应用根组件

  整体布局：
  - 顶部：品牌标识 + 搜索栏 + 设置/定位按钮
  - 中部：全屏 OpenStreetMap 地图
  - 底部：坐标信息 + 图层切换

  状态管理：使用 Pinia mapStore 统一管理地图状态
-->
<template>
  <div class="relative w-full h-[100dvh] overflow-hidden bg-white dark:bg-slate-950">
    <!-- ==================== 顶部覆盖层 ==================== -->
    <header
      class="absolute top-0 left-0 right-0 z-40 pointer-events-none"
      aria-label="应用头部"
    >
      <div class="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div class="flex items-start justify-between gap-4">
          <!-- 左侧：品牌 + 搜索栏 -->
          <div class="flex-1 max-w-xl pointer-events-auto">
            <!-- 品牌徽章 -->
            <div class="inline-flex items-center gap-2.5 px-4 py-2 mb-3 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-900/5 dark:shadow-black/20 ring-1 ring-slate-200/60 dark:ring-slate-700/40">
              <!-- 品牌图标 -->
              <svg class="w-7 h-7 text-brand-600 dark:text-brand-400" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="15" fill="currentColor" opacity="0.15"/>
                <circle cx="16" cy="16" r="10" stroke="currentColor" stroke-width="1.5"/>
                <path d="M16 6L16 26" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2"/>
                <path d="M6 16L26 16" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2"/>
              </svg>
              <div>
                <h1 class="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">
                  {{ $t('app.title') }}
                </h1>
                <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium leading-tight">
                  {{ $t('app.subtitle') }}
                </p>
              </div>
            </div>

            <!-- 搜索栏 -->
            <SearchBar @select="handleSearchSelect" />
          </div>

          <!-- 右侧：设置按钮 + 定位按钮 -->
          <div class="flex flex-col items-end gap-2 pointer-events-auto pt-1">
            <SettingsMenu />
            <LocationButton />
          </div>
        </div>
      </div>
    </header>

    <!-- ==================== 地图主体（全屏） ==================== -->
    <MapView />

    <!-- ==================== 底部信息栏 ==================== -->
    <footer
      class="absolute bottom-0 left-0 right-0 z-40"
      aria-label="地图信息"
    >
      <div class="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between gap-4">
          <!-- 坐标和缩放级别信息 -->
          <InfoPanel :center="mapStore.currentCenter" :zoom="mapStore.currentZoom" />
          <!-- 图层切换 -->
          <LayerControl />
        </div>
      </div>
    </footer>

    <!-- ==================== 新手引导提示 ==================== -->
    <Transition name="hint-fade">
      <div
        v-if="showHint"
        class="absolute bottom-24 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
      >
        <div class="px-5 py-2.5 bg-brand-600/95 backdrop-blur-md text-white text-sm font-medium rounded-full shadow-xl animate-pulse-dot">
          {{ $t('app.tagline') }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
/**
 * App.vue - 应用根组件
 *
 * 职责：
 * 1. 组合所有子组件（地图、搜索、图层、定位、设置）
 * 2. 协调搜索选中 → 地图定位的交互流程
 * 3. 恢复用户的主题和语言偏好
 */
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useMapStore } from '@/stores/map'
import { useTheme } from '@/composables/useTheme'
import MapView from '@/components/MapView.vue'
import SearchBar from '@/components/SearchBar.vue'
import LayerControl from '@/components/LayerControl.vue'
import LocationButton from '@/components/LocationButton.vue'
import InfoPanel from '@/components/InfoPanel.vue'
import SettingsMenu from '@/components/SettingsMenu.vue'
import type { SearchResult } from '@/types'

// ==================== 依赖 ====================
const { locale } = useI18n()
const mapStore = useMapStore()
const { initTheme } = useTheme()

// ==================== 响应式数据 ====================
/** 是否显示新手引导提示 */
const showHint = ref(true)

// ==================== 方法 ====================

/**
 * 处理用户选中搜索结果的回调
 * 1. 飞到目标位置
 * 2. 清除旧标记并添加新的地点标记
 */
function handleSearchSelect(result: SearchResult) {
  mapStore.flyTo(result.position, 16)
  mapStore.clearMarkers()
  mapStore.addMarker(
    result.position,
    `<strong>${result.name}</strong><br><small>${result.displayName}</small>`
  )
}

// ==================== 生命周期 ====================

onMounted(() => {
  // 初始化主题（应用保存的偏好或系统默认）
  initTheme()

  // 恢复保存的语言偏好
  const savedLocale = localStorage.getItem('osm-locale')
  if (savedLocale === 'zh' || savedLocale === 'en') {
    locale.value = savedLocale
  }

  // 6 秒后自动隐藏引导提示
  setTimeout(() => {
    showHint.value = false
  }, 6000)
})
</script>

<style scoped>
/* 引导提示过渡动画 */
.hint-fade-enter-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.hint-fade-leave-active {
  transition: all 0.5s ease-in;
}
.hint-fade-enter-from {
  opacity: 0;
  transform: translate(-50%, 20px);
}
.hint-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, 10px);
}
</style>
