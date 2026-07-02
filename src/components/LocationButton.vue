/**
 * 定位按钮组件
 * 点击后使用浏览器 Geolocation API 获取并标记用户的当前位置
 */
<template>
  <button
    @click="handleLocate"
    :disabled="locating"
    class="flex items-center justify-center w-10 h-10 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-xl shadow-lg shadow-slate-900/5 dark:shadow-black/20 ring-1 ring-slate-200/60 dark:ring-slate-700/40 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 active:scale-95"
    :title="$t('location.myLocation')"
    aria-label="定位我的位置"
  >
    <!-- 罗盘图标（空闲状态） -->
    <svg
      v-if="!locating"
      class="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
        d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
      <circle cx="12" cy="12" r="3" stroke-width="2" />
    </svg>

    <!-- 旋转加载图标（定位中状态） -->
    <svg
      v-else
      class="w-5 h-5 animate-spin text-blue-500"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  </button>
</template>

<script setup lang="ts">
/**
 * LocationButton - 定位按钮组件
 *
 * 职责：
 * 1. 点击触发浏览器地理位置定位
 * 2. 定位中显示加载状态
 * 3. 定位后在地图上标记用户位置和精度圆
 */
import { ref } from 'vue'
import { useMapStore } from '@/stores/map'

// --- Store ---
const mapStore = useMapStore()

// --- 响应式数据 ---
const locating = ref(false)

// --- 方法 ---

/** 触发定位 */
function handleLocate() {
  locating.value = true

  // 检查浏览器是否支持地理定位
  if (!navigator.geolocation) {
    locating.value = false
    return
  }

  // 调用 store 中的定位方法
  mapStore.locateUser()

  // 3 秒后恢复按钮状态
  setTimeout(() => {
    locating.value = false
  }, 3000)
}
</script>
