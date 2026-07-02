/**
 * 地理编码 Composable
 * 封装 Nominatim API（OpenStreetMap 官方地理编码服务）的调用逻辑
 * 支持正向搜索（地名 → 坐标）和反向搜索（坐标 → 地名）
 */
import { ref } from 'vue'
import type { GeocodingResult, SearchResult } from '@/types'

/** Nominatim API 地址 */
const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org'

const results = ref<SearchResult[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

export function useGeocoding() {
  /**
   * 正向地理编码：根据关键词搜索地点
   * @param query - 搜索关键词（地名、地址等）
   * @returns 搜索结果数组
   */
  async function search(query: string): Promise<SearchResult[]> {
    if (!query.trim()) {
      results.value = []
      return []
    }

    loading.value = true
    error.value = null

    try {
      const params = new URLSearchParams({
        q: query,
        format: 'json',
        addressdetails: '1',
        limit: '8', // 最多返回 8 条结果
        'accept-language': 'zh', // 优先返回中文结果
      })

      const response = await fetch(`${NOMINATIM_BASE}/search?${params}`, {
        headers: {
          // Nominatim 要求设置 User-Agent
          'User-Agent': 'OSMExplorer/1.0 (international map application)',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data: GeocodingResult[] = await response.json()

      // 转换为前端使用的格式
      const mapped: SearchResult[] = data.map((item) => ({
        name: item.displayName.split(',')[0].trim(),
        displayName: item.displayName,
        position: {
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
        },
        category: item.class,
        type: item.type,
      }))

      results.value = mapped
      return mapped
    } catch (e) {
      const msg = e instanceof Error ? e.message : '未知错误'
      error.value = msg
      results.value = []
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * 反向地理编码：根据坐标获取地名
   * @param lat - 纬度
   * @param lng - 经度
   * @returns 地点信息，失败返回 null
   */
  async function reverse(lat: number, lng: number): Promise<SearchResult | null> {
    try {
      const params = new URLSearchParams({
        lat: lat.toString(),
        lon: lng.toString(),
        format: 'json',
        'accept-language': 'zh',
      })

      const response = await fetch(`${NOMINATIM_BASE}/reverse?${params}`, {
        headers: {
          'User-Agent': 'OSMExplorer/1.0 (international map application)',
        },
      })

      if (!response.ok) return null

      const item: GeocodingResult = await response.json()

      return {
        name: item.displayName.split(',')[0].trim(),
        displayName: item.displayName,
        position: { lat: parseFloat(item.lat), lng: parseFloat(item.lon) },
        category: item.class,
        type: item.type,
      }
    } catch {
      return null
    }
  }

  /** 清除搜索结果和状态 */
  function clear() {
    results.value = []
    loading.value = false
    error.value = null
  }

  return {
    results,
    loading,
    error,
    search,
    reverse,
    clear,
  }
}
