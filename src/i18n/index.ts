/**
 * i18n 国际化配置
 * 默认语言：中文 (zh)
 * 支持语言：中文、English
 */
import { createI18n } from 'vue-i18n'
import zh from './locales/zh'
import en from './locales/en'

const i18n = createI18n({
  legacy: false, // 使用 Composition API 模式
  locale: 'zh', // 默认语言：中文
  fallbackLocale: 'zh', // 回退语言：中文
  messages: {
    zh,
    en,
  },
})

export default i18n
