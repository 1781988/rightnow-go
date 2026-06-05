const mock = require('./mock')
const storage = require('./storage')

const apiBase = 'http://localhost:8000/api'

function normalizeRoute(route) {
  if (!route || !route.timeline) return route
  const points = route.timeline.map((item) => ({
    latitude: item.poi.latitude,
    longitude: item.poi.longitude
  }))
  if (!route.map && points.length) {
    const startLocation = route.intent && route.intent.start_location
    const center = startLocation && startLocation.latitude && startLocation.longitude
      ? { latitude: startLocation.latitude, longitude: startLocation.longitude }
      : points[0]
    route.map = {
      center,
      markers: route.timeline.map((item) => ({
        id: item.order,
        latitude: item.poi.latitude,
        longitude: item.poi.longitude,
        title: item.poi.name,
        width: 30,
        height: 30,
        callout: {
          content: `${item.order}. ${item.poi.name}`,
          display: 'ALWAYS',
          borderRadius: 8,
          padding: 6
        }
      })),
      polyline: [{
        points,
        color: '#1F1A13',
        width: 5
      }]
    }
  }
  if (!route.service_bundle) {
    const couponCount = route.timeline.filter((item) => item.poi.avg_price > 0).length
    route.service_bundle = {
      coupon_count: couponCount,
      coupon_saving_estimated: route.summary && route.summary.coupon_saving_estimated || couponCount * 12,
      queue_count: route.timeline.filter((item) => item.poi.queue_minutes > 10).length,
      booking_count: route.timeline.filter((item) => item.poi.booking_available !== false).length,
      ride_segments: Math.max(0, route.timeline.length - 1),
      bundle_title: '一键打包本路线服务',
      entries: ['优惠券打包', '排队取号', '餐厅预订', '打车/骑行']
    }
  }
  if (!route.share_card) {
    route.share_card = {
      title: route.summary && route.summary.title || '上海本地路线',
      subtitle: `${route.timeline.length}站 · 可分享同款路线`,
      style: '小红书风格路线长图',
      copy: `今天的路线：${route.timeline.map((item) => item.poi.name).slice(0, 4).join(' → ')}。`,
      qr_hint: '好友扫码即可体验同款路线',
      tags: ['上海', 'AI路线', '即刻路书']
    }
  }
  return route
}

function fallback(path, data) {
  if (path === '/location/reverse') {
    const lat = Number(data.latitude)
    const lng = Number(data.longitude)
    if ((lat > 30 && lat < 32 && lng > 120 && lng < 122) || (lat > 22 && lat < 24 && lng > 112 && lng < 114.5)) {
      return { name: '人民广场附近', city: '上海市', district: '黄浦区', landmark: '人民广场附近', address: '上海市黄浦区附近', latitude: lat, longitude: lng }
    }
    return { name: '人民广场附近', city: '上海市', district: '黄浦区', landmark: '人民广场附近', address: '上海市黄浦区人民广场附近', latitude: 31.2317, longitude: 121.4752 }
  }
  if (path === '/intent/parse') return mock.parseIntent(data)
  if (path === '/route/generate') {
    const route = normalizeRoute(mock.generateRoute(data))
    storage.set('current_route', route)
    return route
  }
  if (path === '/route/replace_poi') {
    const route = normalizeRoute(mock.replacePoi(storage.get('current_route'), data.target_order))
    storage.set('current_route', route)
    return route
  }
  if (path === '/route/dynamic_adjust') {
    const route = normalizeRoute(mock.dynamicAdjust(storage.get('current_route'), data.trigger))
    storage.set('current_route', route)
    return route
  }
  if (path === '/poi/list') return mock.pois
  return {}
}

function request(path, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${apiBase}${path}`,
      method,
      data,
      success: (res) => {
        if (res.data && res.data.success !== false) {
          const payload = res.data.data || res.data
          resolve(normalizeRoute(payload))
        } else {
          resolve(fallback(path, data))
        }
      },
      fail: () => resolve(fallback(path, data)),
    })
  })
}

module.exports = {
  get: (path) => request(path),
  post: (path, data) => request(path, 'POST', data),
  normalizeRoute,
}
