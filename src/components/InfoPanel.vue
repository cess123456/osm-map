/**
 * 信息面板组件
 * 显示地图当前的经纬度坐标和缩放级别
 */
<template>
  <div
    class="flex items-center gap-4 px-4 py-2.5 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-xl shadow-lg shadow-slate-900/5 dark:shadow-black/20 ring-1 ring-slate-200/60 dark:ring-slate-700/40 text-xs font-mono text-slate-500 dark:text-slate-400"
    aria-label="地图坐标和缩放信息"
  >
    <!-- 经纬度坐标 -->
    <div class="flex items-center gap-1.5">
      <svg class="w-3.5 h-3.5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <!-- 格式化显示：保留 4 位小数 -->
      <span>{{ formatCoord(center.lat) }}, {{ formatCoord(center.lng) }}</span>
    </div>

    <!-- 分隔线 -->
    <span class="w-px h-3.5 bg-slate-200 dark:bg-slate-700"></span>

    <!-- 缩放级别 -->
    <div class="flex items-center gap-1.5">
      <svg class="w-3.5 h-3.5 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
      </svg>
      <span>缩放 {{ zoom }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * InfoPanel - 信息面板组件
 *
 * 职责：
 * 1. 显示当前地图中心坐标（纬度/经度，保留4位小数）
 * 2. 显示当前缩放级别
 */
import type { LatLng } from '@/types'

// --- Props ---
defineProps<{
  center: LatLng
  zoom: number
}>()

// --- 工具方法 ---

/** 格式化坐标为 4 位小数 */
function formatCoord(value: number): string {
  return value.toFixed(4)
}
</script>
