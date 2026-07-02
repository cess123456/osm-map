/**
 * 地图状态管理 Store
 * 使用 Pinia 管理地图实例、图层、标记、坐标等全局状态
 * 确保所有组件共享同一份地图状态，避免多实例问题
 */
import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import L from 'leaflet'
import type { TileLayerId, TileLayerConfig, LatLng, UserLocation } from '@/types'

/**
 * 可用的瓦片图层配置
 *
 * 当前使用 OpenStreetMap 官方瓦片服务器。
 * 如果部署到国内网络环境，可将 standard 图层切换为 OSM 法国镜像：
 *   https://a.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png
 */
const TILE_LAYERS: Record<TileLayerId, TileLayerConfig> = {
  standard: {
    id: 'standard',
    name: '标准',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 贡献者',
    maxZoom: 19,
  },
  transport: {
    id: 'transport',
    name: '交通',
    url: 'https://tile.thunderforest.com/transport/{z}/{x}/{y}.png?apikey=6170aad10dfd42a4ac0e9dde0b5b59bf',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 贡献者 &copy; <a href="https://www.thunderforest.com/">Thunderforest</a>',
    maxZoom: 19,
  },
  cycling: {
    id: 'cycling',
    name: '骑行',
    url: 'https://tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=6170aad10dfd42a4ac0e9dde0b5b59bf',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 贡献者 &copy; <a href="https://www.thunderforest.com/">Thunderforest</a>',
    maxZoom: 19,
  },
  humanitarian: {
    id: 'humanitarian',
    name: '人道主义',
    url: 'https://a.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 贡献者，由 <a href="https://www.hotosm.org/">HOT</a> 提供',
    maxZoom: 19,
  },
  official: {
    id: 'official',
    name: '官方原版',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> 贡献者',
    maxZoom: 19,
  },
}

/** 地图默认中心点（北京天安门） */
const DEFAULT_CENTER: LatLng = { lat: 39.9042, lng: 116.4074 }
const DEFAULT_ZOOM = 5

export const useMapStore = defineStore('map', () => {
  // ==================== 状态 ====================

  /** Leaflet 地图实例（使用 shallowRef 避免深度响应式导致性能问题） */
  const mapInstance = shallowRef<L.Map | null>(null)

  /** 当前图层 ID */
  const currentLayer = ref<TileLayerId>('standard')

  /** 当前活跃的瓦片图层 */
  const activeTileLayer = shallowRef<L.TileLayer | null>(null)

  /** 地图当前中心坐标 */
  const currentCenter = ref<LatLng>({ ...DEFAULT_CENTER })

  /** 地图当前缩放级别 */
  const currentZoom = ref(DEFAULT_ZOOM)

  /** 用户地理位置 */
  const userLocation = ref<UserLocation | null>(null)

  /** 用户位置标记 */
  const locationMarker = shallowRef<L.CircleMarker | null>(null)

  /** 地图是否已初始化（DOM 容器就绪） */
  const mapReady = ref(false)

  /** 地图错误信息 */
  const mapError = ref<string | null>(null)

  // ==================== 方法 ====================

  /**
   * 初始化地图实例
   * @param containerId - 地图容器元素的 ID
   * @returns 初始化后的地图实例，失败返回 null
   */
  function initMap(containerId: string): L.Map | null {
    // 如果已存在地图实例，先销毁
    if (mapInstance.value) {
      destroyMap()
    }

    const container = document.getElementById(containerId)
    if (!container) {
      mapError.value = '找不到地图容器元素'
      console.error('[地图] 找不到容器: #' + containerId)
      return null
    }

    try {
      // 创建 Leaflet 地图实例
      const map = L.map(containerId, {
        center: [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng],
        zoom: DEFAULT_ZOOM,
        zoomControl: false, // 自定义缩放控件位置
        attributionControl: true,
        maxZoom: 20,
        minZoom: 2,
      })

      // 添加默认瓦片图层
      const tileLayer = L.tileLayer(TILE_LAYERS.standard.url, {
        attribution: TILE_LAYERS.standard.attribution,
        maxZoom: TILE_LAYERS.standard.maxZoom,
        crossOrigin: true,
      })
      tileLayer.addTo(map)
      activeTileLayer.value = tileLayer

      // 监听地图移动，同步坐标和缩放级别
      map.on('moveend', () => {
        const center = map.getCenter()
        currentCenter.value = { lat: center.lat, lng: center.lng }
        currentZoom.value = map.getZoom()
      })

      // 监听瓦片图层加载错误
      tileLayer.on('tileerror', (e) => {
        console.warn('[地图] 瓦片加载失败:', e.tile.src)
      })

      // 添加缩放控件（右下角）
      L.control.zoom({ position: 'bottomright' }).addTo(map)

      // 添加比例尺控件（左下角）
      L.control.scale({ position: 'bottomleft', imperial: true, metric: true }).addTo(map)

      // 强制地图重新计算容器尺寸，解决容器在某些情况下尺寸为 0 的问题
      setTimeout(() => {
        map.invalidateSize()
      }, 100)

      mapInstance.value = map
      // 初始化即视为就绪（容器已存在、控件已添加）
      mapReady.value = true
      console.log('[地图] 初始化完成，默认中心:', DEFAULT_CENTER)
      return map
    } catch (e) {
      const msg = e instanceof Error ? e.message : '地图初始化失败'
      mapError.value = msg
      console.error('[地图] 初始化失败:', msg)
      return null
    }
  }

  /**
   * 切换瓦片图层
   * @param layerId - 目标图层 ID
   */
  function switchLayer(layerId: TileLayerId) {
    const map = mapInstance.value
    if (!map) return

    // 移除旧图层
    if (activeTileLayer.value) {
      map.removeLayer(activeTileLayer.value)
    }

    // 添加新图层
    const config = TILE_LAYERS[layerId]
    if (!config) {
      console.warn('[地图] 未知的图层 ID:', layerId)
      return
    }

    const tileLayer = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: config.maxZoom,
      crossOrigin: true,
    })
    tileLayer.addTo(map)
    activeTileLayer.value = tileLayer
    currentLayer.value = layerId
  }

  /**
   * 平滑飞往指定位置
   * @param pos - 目标坐标
   * @param zoom - 目标缩放级别，默认 15
   */
  function flyTo(pos: LatLng, zoom = 15) {
    const map = mapInstance.value
    if (!map) return

    map.flyTo([pos.lat, pos.lng], zoom, {
      duration: 1.2,
      easeLinearity: 0.25,
    })
  }

  /**
   * 在地图上添加标记
   * @param pos - 标记位置
   * @param popupContent - 弹窗内容（HTML 字符串）
   * @returns 创建的标记实例
   */
  function addMarker(pos: LatLng, popupContent?: string): L.Marker | null {
    const map = mapInstance.value
    if (!map) return null

    // 使用自定义 SVG 图标
    const icon = L.divIcon({
      className: 'custom-marker',
      html: `<div class="marker-pin">
        <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0z" fill="#3d8e6d" stroke="#2d7257" stroke-width="1.5"/>
          <circle cx="14" cy="13" r="5" fill="white"/>
        </svg>
      </div>`,
      iconSize: [28, 36],
      iconAnchor: [14, 36],
      popupAnchor: [0, -38],
    })

    const marker = L.marker([pos.lat, pos.lng], { icon }).addTo(map)

    if (popupContent) {
      marker.bindPopup(popupContent, {
        closeButton: true,
        className: 'custom-popup',
        maxWidth: 300,
      })
      marker.openPopup()
    }

    return marker
  }

  /**
   * 清除地图上所有标记
   */
  function clearMarkers() {
    const map = mapInstance.value
    if (!map) return

    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer)
      }
    })
  }

  /**
   * 定位用户当前位置
   * 使用浏览器 Geolocation API
   */
  function locateUser() {
    const map = mapInstance.value
    if (!map) return

    if (!navigator.geolocation) {
      console.warn('[地图] 浏览器不支持地理定位')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: UserLocation = {
          position: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          },
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        }
        userLocation.value = loc

        // 移除旧位置标记
        if (locationMarker.value) {
          map.removeLayer(locationMarker.value)
        }

        // 创建新的位置标记（蓝色圆点）
        locationMarker.value = L.circleMarker([loc.position.lat, loc.position.lng], {
          radius: 8,
          fillColor: '#3b82f6',
          color: '#ffffff',
          weight: 2.5,
          opacity: 1,
          fillOpacity: 0.85,
        }).addTo(map)

        // 精度圆（灰色半透明）
        const accuracyCircle = L.circle([loc.position.lat, loc.position.lng], {
          radius: loc.accuracy,
          color: '#3b82f6',
          weight: 1,
          opacity: 0.25,
          fillColor: '#3b82f6',
          fillOpacity: 0.1,
        }).addTo(map)

        locationMarker.value.bindPopup(
          `<strong>您在这里</strong><br>精度: ${Math.round(loc.accuracy)}m`
        )

        map.fitBounds(accuracyCircle.getBounds().pad(0.5))
      },
      (err) => {
        console.warn('[地图] 定位失败:', err.message)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    )
  }

  /**
   * 销毁地图实例，清理所有资源
   */
  function destroyMap() {
    if (mapInstance.value) {
      mapInstance.value.remove()
      mapInstance.value = null
      activeTileLayer.value = null
      locationMarker.value = null
      mapReady.value = false
    }
  }

  /** 获取所有可用图层配置 */
  function getTileLayers(): TileLayerConfig[] {
    return Object.values(TILE_LAYERS)
  }

  // ==================== 导出 ====================

  return {
    // 状态
    mapInstance,
    currentLayer,
    currentCenter,
    currentZoom,
    userLocation,
    mapReady,
    mapError,
    // 方法
    initMap,
    switchLayer,
    flyTo,
    addMarker,
    clearMarkers,
    locateUser,
    destroyMap,
    getTileLayers,
  }
})
