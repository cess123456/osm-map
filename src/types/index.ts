/**
 * 应用类型定义
 */

/** 经纬度坐标 */
export interface LatLng {
  lat: number
  lng: number
}

/** 地图地点 */
export interface MapLocation {
  id: string
  name: string
  displayName: string
  position: LatLng
  category?: string
  icon?: string
}

/** Nominatim API 返回的地理编码结果 */
export interface GeocodingResult {
  placeId: number
  licence: string
  osmType: string
  osmId: number
  boundingbox: [string, string, string, string]
  lat: string
  lon: string
  displayName: string
  class: string
  type: string
  importance: number
  icon?: string
}

/** 前端使用的搜索结果 */
export interface SearchResult {
  name: string
  displayName: string
  position: LatLng
  category: string
  type: string
}

/** 瓦片图层类型标识 */
export type TileLayerId = 'standard'| 'humanitarian'| 'official'

/** 瓦片图层配置 */
export interface TileLayerConfig {
  id: TileLayerId
  name: string
  url: string
  attribution: string
  maxZoom: number
}

/** 主题模式 */
export type ThemeMode = 'light' | 'dark' | 'system'

/** 用户地理位置 */
export interface UserLocation {
  position: LatLng
  accuracy: number // 精度（米）
  timestamp: number
}
