/**
 * 应用入口文件
 * 初始化 Vue 应用、Pinia 状态管理、i18n 国际化
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import i18n from './i18n'
import App from './App.vue'

// 解决 Leaflet 默认图标在打包后路径失效的问题
// 使用 CDN URL 加载默认 marker 图标
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://a.tile.openstreetmap.fr/osmfr/0/0/0.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// 全局样式（Tailwind CSS + 自定义样式）
import './assets/styles/main.css'

// ==================== 创建应用 ====================

const app = createApp(App)

// 注册 Pinia 状态管理
app.use(createPinia())

// 注册 i18n 国际化（默认中文）
app.use(i18n)

// 挂载到 #app 元素
app.mount('#app')
