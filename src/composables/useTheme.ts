/**
 * 主题管理 Composable
 * 管理应用的主题模式：亮色、暗色、跟随系统
 * 通过操作 HTML 的 dark class 来实现 Tailwind CSS 的暗色模式切换
 */
import { ref } from 'vue'
import type { ThemeMode } from '@/types'

/**
 * 当前主题模式
 * 优先从 localStorage 读取用户保存的偏好，默认为系统模式
 */
const theme = ref<ThemeMode>(
  (localStorage.getItem('osm-theme') as ThemeMode) || 'system'
)

/** 系统是否处于暗色模式 */
const systemDark = ref(false)

/**
 * 获取当前生效的主题（亮色/暗色）
 * 如果设置为"跟随系统"，则根据系统偏好决定
 */
function getEffectiveTheme(): 'light' | 'dark' {
  if (theme.value === 'system') {
    return systemDark.value ? 'dark' : 'light'
  }
  return theme.value === 'dark' ? 'dark' : 'light'
}

/**
 * 应用主题到 DOM
 * 通过添加/移除 HTML 元素的 'dark' class 来控制 Tailwind 暗色模式
 */
function applyTheme(effective: 'light' | 'dark') {
  const root = document.documentElement
  if (effective === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

/**
 * 设置主题模式
 * @param mode - 目标主题模式
 */
function setTheme(mode: ThemeMode) {
  theme.value = mode
  localStorage.setItem('osm-theme', mode)
  applyTheme(getEffectiveTheme())
}

/**
 * 初始化主题系统
 * 监听系统主题变化，应用初始主题
 */
function initTheme() {
  // 监听系统主题变化
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  systemDark.value = media.matches

  media.addEventListener('change', (e) => {
    systemDark.value = e.matches
    if (theme.value === 'system') {
      applyTheme(e.matches ? 'dark' : 'light')
    }
  })

  // 应用初始主题
  applyTheme(getEffectiveTheme())
}

export function useTheme() {
  return {
    theme,
    getEffectiveTheme,
    setTheme,
    initTheme,
  }
}
