/**
 * 地点搜索组件
 * 使用 Nominatim API（OpenStreetMap 官方地理编码服务）进行地名搜索
 * 支持防抖输入、键盘导航、结果下拉列表
 */
<template>
  <div class="relative w-full max-w-xl">
    <!-- 搜索输入框 -->
    <div
      class="relative flex items-center bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-900/5 dark:shadow-black/20 ring-1 ring-slate-200/60 dark:ring-slate-700/40 transition-all duration-200"
      :class="{
        'ring-brand-400 shadow-brand-500/10 ring-2': focused || query.length > 0,
      }"
    >
      <!-- 搜索图标 -->
      <div class="pl-4 pr-2 text-slate-400 dark:text-slate-500">
        <svg
          v-if="!loading"
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <!-- 加载中旋转图标 -->
        <svg
          v-else
          class="w-5 h-5 animate-spin text-brand-500"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      </div>

      <input
        ref="inputRef"
        v-model="query"
        type="text"
        :placeholder="$t('search.placeholder')"
        class="flex-1 py-3.5 pr-4 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none text-sm font-medium"
        @focus="handleFocus"
        @blur="handleBlur"
        @keydown.escape="clearSearch"
        @keydown.enter="handleEnter"
        aria-label="搜索地点"
        autocomplete="off"
        spellcheck="false"
      />

      <!-- 清除按钮 -->
      <button
        v-if="query.length > 0"
        @mousedown.prevent="clearSearch"
        class="pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        aria-label="清除搜索"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- 搜索结果下拉面板 -->
    <div
      v-if="showResults && (results.length > 0 || loading || error)"
      class="absolute top-full left-0 right-0 mt-2 bg-white/98 dark:bg-slate-800/98 backdrop-blur-lg rounded-2xl shadow-xl shadow-slate-900/10 dark:shadow-black/25 ring-1 ring-slate-200/60 dark:ring-slate-700/40 overflow-hidden z-50 animate-slide-up"
    >
      <!-- 加载中 -->
      <div
        v-if="loading"
        class="flex items-center gap-3 px-5 py-4 text-sm text-slate-500 dark:text-slate-400"
      >
        <div class="w-4 h-4 rounded-full border-2 border-brand-200 dark:border-brand-700 border-t-brand-500 animate-spin"></div>
        {{ $t('search.searching') }}
      </div>

      <!-- 搜索出错 -->
      <div
        v-else-if="error"
        class="px-5 py-4 text-sm text-red-500"
      >
        {{ $t('search.error') }}
      </div>

      <!-- 无结果 -->
      <div
        v-else-if="results.length === 0 && !loading"
        class="px-5 py-4 text-sm text-slate-500 dark:text-slate-400"
      >
        {{ $t('search.noResults') }}
      </div>

      <!-- 结果列表 -->
      <ul v-else class="divide-y divide-slate-100 dark:divide-slate-700/50">
        <li
          v-for="(result, index) in results"
          :key="index"
          @mousedown.prevent="selectResult(result)"
          class="px-5 py-3.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-150 group"
        >
          <div class="flex items-start gap-3">
            <!-- 地点图标 -->
            <div class="flex-shrink-0 mt-0.5 w-7 h-7 rounded-lg bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center">
              <svg class="w-4 h-4 text-brand-600 dark:text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                {{ result.name }}
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {{ result.displayName }}
              </p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * SearchBar - 地点搜索组件
 *
 * 职责：
 * 1. 接受用户输入，防抖后调用 Nominatim API 搜索地点
 * 2. 展示搜索结果下拉列表
 * 3. 选中结果后通知父组件定位到该地点
 */
import { ref, watch, onUnmounted } from 'vue'
import type { SearchResult } from '@/types'
import { useGeocoding } from '@/composables/useGeocoding'

// --- 事件定义 ---
const emit = defineEmits<{
  /** 用户选中一个搜索结果 */
  (e: 'select', result: SearchResult): void
}>()

// --- 地理编码 ---
const { results, loading, error, search, clear } = useGeocoding()

// --- 响应式数据 ---
const query = ref('')
const focused = ref(false)
const showResults = ref(false)
const inputRef = ref<HTMLInputElement | null>(null)

// --- 防抖计时器 ---
let debounceTimer: ReturnType<typeof setTimeout> | null = null

/**
 * 监听搜索关键词变化
 * 350ms 防抖后发起 API 请求
 */
watch(query, (val) => {
  if (debounceTimer) clearTimeout(debounceTimer)

  if (!val.trim()) {
    clear()
    showResults.value = false
    return
  }

  debounceTimer = setTimeout(() => {
    search(val)
    showResults.value = true
  }, 350)
})

// --- 方法 ---

/** 输入框获取焦点 */
function handleFocus() {
  focused.value = true
  if (query.value.trim() && results.value.length > 0) {
    showResults.value = true
  }
}

/** 输入框失去焦点（延迟隐藏，给点击结果留时间） */
function handleBlur() {
  focused.value = false
  setTimeout(() => {
    showResults.value = false
  }, 200)
}

/** 回车键选中第一个结果 */
function handleEnter() {
  if (results.value.length > 0) {
    selectResult(results.value[0])
  }
}

/** 选中搜索结果 */
function selectResult(result: SearchResult) {
  query.value = result.name
  showResults.value = false
  emit('select', result)
  inputRef.value?.blur()
}

/** 清除搜索 */
function clearSearch() {
  query.value = ''
  clear()
  showResults.value = false
  inputRef.value?.focus()
}

// --- 生命周期 ---
onUnmounted(() => {
  // 清理防抖计时器
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>
