/**
 * 图层切换组件
 * 允许用户在多种地图图层之间切换
 */
<template>
  <div class="relative" data-layer-control>
    <!-- 图层切换按钮 -->
    <button
      @click="togglePanel"
      class="flex items-center gap-2.5 px-4 py-2.5 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-xl shadow-lg shadow-slate-900/5 dark:shadow-black/20 ring-1 ring-slate-200/60 dark:ring-slate-700/40 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 transition-all duration-200 relative z-10"
      :aria-expanded="open"
      aria-label="切换地图图层"
    >
      <!-- 图层图标 -->
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
      <!-- 当前图层名称（桌面端可见） -->
      <span class="hidden sm:inline">{{ $t(`layers.${mapStore.currentLayer}`) }}</span>
      <!-- 展开箭头 -->
      <svg
        class="w-3.5 h-3.5 transition-transform duration-200"
        :class="{ 'rotate-180': open }"
        fill="none" stroke="currentColor" viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <!-- 图层选项下拉面板（fixed 定位以脱离父级 stacking context） -->
    <Transition name="layer-panel">
      <div
        v-if="open"
        :style="dropdownStyle"
        class="bg-white/98 dark:bg-slate-800/98 backdrop-blur-lg rounded-2xl shadow-xl shadow-slate-900/10 dark:shadow-black/25 ring-1 ring-slate-200/60 dark:ring-slate-700/40 overflow-hidden"
        style="z-index: 9999"
        @click.stop
      >
        <div class="p-1.5">
          <button
            v-for="layer in layers"
            :key="layer.id"
            @click="selectLayer(layer.id)"
            class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-left transition-all duration-150"
            :class="
              mapStore.currentLayer === layer.id
                ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
            "
          >
            <!-- 单选按钮指示器 -->
            <span
              class="flex-shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors duration-150"
              :class="
                mapStore.currentLayer === layer.id
                  ? 'border-brand-500'
                  : 'border-slate-300 dark:border-slate-600'
              "
            >
              <span
                v-if="mapStore.currentLayer === layer.id"
                class="w-2 h-2 rounded-full bg-brand-500"
              ></span>
            </span>
            <!-- 图层名称 -->
            <span>{{ $t(`layers.${layer.id}`) }}</span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
/**
 * LayerControl - 图层切换组件
 *
 * 职责：
 * 1. 展示当前地图图层
 * 2. 提供下拉菜单让用户切换不同图层
 * 3. 从 i18n 读取各图层的本地化名称
 *
 * 实现要点：
 * - 使用 fixed 定位 + 动态计算坐标
 * - 点击外部区域自动关闭
 */
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useMapStore } from '@/stores/map'
import type { TileLayerId } from '@/types'

// --- Store ---
const mapStore = useMapStore()

// --- 响应式数据 ---
const open = ref(false)
const buttonRect = ref<{ top: number; left: number; bottom: number } | null>(null)
const layers = mapStore.getTileLayers()

// --- 计算属性 ---

/** 下拉框位置样式（显示在按钮上方） */
const dropdownStyle = computed(() => {
  if (!buttonRect.value) {
    return { display: 'none' }
  }
  return {
    position: 'fixed' as const,
    bottom: `${window.innerHeight - buttonRect.value.top + 8}px`,
    left: `${buttonRect.value.left}px`,
    minWidth: '200px',
  }
})

// --- 方法 ---

/** 展开/收起面板 */
function togglePanel(event: MouseEvent) {
  if (!open.value) {
    const button = event.currentTarget as HTMLElement
    const rect = button.getBoundingClientRect()
    buttonRect.value = {
      top: rect.top,
      left: rect.left,
      bottom: rect.bottom,
    }
  }
  open.value = !open.value
}

/** 选中图层 */
function selectLayer(id: TileLayerId) {
  mapStore.switchLayer(id)
  open.value = false
}

/** 点击外部关闭 */
function handleClickOutside(event: MouseEvent) {
  if (!open.value) return
  const target = event.target as HTMLElement
  if (!target.closest('[data-layer-control]')) {
    open.value = false
  }
}

// --- 生命周期 ---

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
/* 面板过渡动画 */
.layer-panel-enter-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.layer-panel-leave-active {
  transition: all 0.15s ease-in;
}
.layer-panel-enter-from,
.layer-panel-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.96);
}
</style>
