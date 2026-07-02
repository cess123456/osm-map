/**
 * 设置菜单组件
 * 提供主题切换（浅色/深色/跟随系统）和语言切换功能
 */
<template>
  <div class="relative" data-settings-menu>
    <!-- 设置按钮 -->
    <button
      @click="toggleMenu"
      class="flex items-center justify-center w-10 h-10 bg-white/95 dark:bg-slate-800/95 backdrop-blur-md rounded-xl shadow-lg shadow-slate-900/5 dark:shadow-black/20 ring-1 ring-slate-200/60 dark:ring-slate-700/40 text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition-all duration-200 hover:scale-105 active:scale-95 relative z-10"
      :aria-expanded="open"
      aria-label="设置菜单"
    >
      <!-- 齿轮图标 -->
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    </button>

    <!-- 下拉菜单（fixed 定位以脱离父级 stacking context） -->
    <Transition name="panel-slide">
      <div
        v-if="open"
        :style="dropdownStyle"
        class="bg-white/98 dark:bg-slate-800/98 backdrop-blur-lg rounded-2xl shadow-xl shadow-slate-900/10 dark:shadow-black/25 ring-1 ring-slate-200/60 dark:ring-slate-700/40 overflow-hidden"
        style="z-index: 9999"
        @click.stop
      >
        <div class="p-2">
          <!-- 主题切换区域 -->
          <div class="mb-1">
            <p class="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              主题
            </p>
            <button
              v-for="opt in themeOptions"
              :key="opt.value"
              @click="handleSetTheme(opt.value); open = false"
              class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-left transition-all duration-150"
              :class="
                theme === opt.value
                  ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
              "
            >
              <span class="w-5 h-5 flex items-center justify-center" v-html="opt.icon"></span>
              <span>{{ $t(`theme.${opt.value}`) }}</span>
            </button>
          </div>

          <div class="border-t border-slate-100 dark:border-slate-700/50 my-1"></div>

          <!-- 语言切换区域 -->
          <div>
            <p class="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              语言
            </p>
            <button
              v-for="lang in languages"
              :key="lang.code"
              @click="switchLang(lang.code); open = false"
              class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-left transition-all duration-150"
              :class="
                currentLocale === lang.code
                  ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
              "
            >
              <span class="text-base">{{ lang.flag }}</span>
              <span>{{ lang.name }}</span>
            </button>
          </div>

          <div class="border-t border-slate-100 dark:border-slate-700/50 my-1"></div>

          <!-- 关于链接 -->
          <a
            href="https://www.openstreetmap.org/about"
            target="_blank"
            rel="noopener noreferrer"
            class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all duration-150"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>关于 OpenStreetMap</span>
            <!-- 外部链接图标 -->
            <svg class="w-3 h-3 ml-auto text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
/**
 * SettingsMenu - 设置菜单组件
 *
 * 职责：
 * 1. 主题切换：浅色 / 深色 / 跟随系统
 * 2. 语言切换：中文 / English
 * 3. 提供 OpenStreetMap 关于链接
 *
 * 实现要点：
 * - 使用 fixed 定位（而非 absolute）+ 动态计算坐标，
 *   解决父级 stacking context / overflow 截断下拉框的问题
 * - 点击外部区域自动关闭
 */
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useTheme } from '@/composables/useTheme'
import type { ThemeMode } from '@/types'

// --- 依赖 ---
const { locale } = useI18n()
const { theme, setTheme } = useTheme()

// --- 响应式数据 ---
const open = ref(false)
const buttonRect = ref<{ top: number; right: number } | null>(null)
const currentLocale = ref(locale.value)

// --- 主题选项（含 SVG 图标） ---
const themeOptions: { value: ThemeMode; icon: string }[] = [
  {
    value: 'light',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>',
  },
  {
    value: 'dark',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>',
  },
  {
    value: 'system',
    icon: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>',
  },
]

// --- 语言选项 ---
const languages = [
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
]

// --- 计算属性 ---

/**
 * 下拉框位置样式
 * 通过 fixed 定位 + 动态计算按钮位置，绕过父级 stacking context
 */
const dropdownStyle = computed(() => {
  if (!buttonRect.value) {
    return { display: 'none' }
  }
  return {
    position: 'fixed' as const,
    top: `${buttonRect.value.top}px`,
    right: `${window.innerWidth - buttonRect.value.right}px`,
    minWidth: '200px',
  }
})

// --- 方法 ---

/** 展开/收起菜单 */
function toggleMenu(event: MouseEvent) {
  if (!open.value) {
    // 打开时记录按钮位置
    const button = event.currentTarget as HTMLElement
    const rect = button.getBoundingClientRect()
    // 下拉框显示在按钮上方，留 8px 间距
    // 按钮高度 40px + 8px 间距 = 48px
    buttonRect.value = {
      top: rect.top - 8, // 8px 间距
      right: rect.right,
    }
    // 需要先渲染再计算下拉框高度，调整 top 值
    nextTick(() => {
      const dropdown = document.querySelector('[data-settings-dropdown]') as HTMLElement | null
      if (dropdown) {
        const dropdownHeight = dropdown.offsetHeight
        buttonRect.value = {
          top: rect.top - dropdownHeight - 8,
          right: rect.right,
        }
      }
    })
  }
  open.value = !open.value
}

/** 设置主题 */
function handleSetTheme(mode: ThemeMode) {
  setTheme(mode)
}

/** 切换语言 */
function switchLang(code: string) {
  locale.value = code
  currentLocale.value = code
  localStorage.setItem('osm-locale', code)
}

/** 点击外部关闭 */
function handleClickOutside(event: MouseEvent) {
  if (!open.value) return
  const target = event.target as HTMLElement
  if (!target.closest('[data-settings-menu]')) {
    open.value = false
  }
}

// --- 生命周期 ---

onMounted(() => {
  // 监听全局点击，关闭外部点击
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
/* 面板滑动过渡动画 */
.panel-slide-enter-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.panel-slide-leave-active {
  transition: all 0.15s ease-in;
}
.panel-slide-enter-from,
.panel-slide-leave-to {
  opacity: 0;
  transform: translateY(6px) scale(0.96);
}
</style>
