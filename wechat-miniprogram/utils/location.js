const api = require('./api')

const SHANGHAI_DEMO_LOCATION = {
  name: '人民广场附近',
  city: '上海市',
  district: '黄浦区',
  landmark: '人民广场附近',
  address: '上海市黄浦区人民广场附近',
  latitude: 31.2317,
  longitude: 121.4752,
  source: 'demo_shanghai_default'
}

function fallbackByCoordinate(latitude, longitude) {
  const lat = Number(latitude)
  const lng = Number(longitude)
  if (lat > 22 && lat < 24 && lng > 112 && lng < 114.5) {
    return {
      name: '人民广场附近',
      city: '上海市',
      district: '黄浦区',
      landmark: '人民广场附近',
      address: '上海市黄浦区附近',
      latitude: lat,
      longitude: lng,
      source: 'demo_shanghai_fallback'
    }
  }
  return Object.assign({}, SHANGHAI_DEMO_LOCATION)
}

function normalizeLocation(location) {
  if (!location || !location.city || location.name === '定位未完成' || location.name === '定位中') {
    return Object.assign({}, SHANGHAI_DEMO_LOCATION)
  }
  const city = location.city || ''
  const district = location.district || ''
  const landmark = location.landmark || location.name || ''
  return Object.assign({}, location, {
    name: landmark || SHANGHAI_DEMO_LOCATION.name,
    city,
    district,
    landmark,
    address: location.address || [city, district, landmark].filter(Boolean).join('')
  })
}

function reverseGeocode(latitude, longitude) {
  return api.post('/location/reverse', { latitude, longitude })
    .then((location) => normalizeLocation(location))
    .catch(() => fallbackByCoordinate(latitude, longitude))
}

function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      success(res) {
        reverseGeocode(res.latitude, res.longitude).then(resolve).catch(() => {
          resolve(fallbackByCoordinate(res.latitude, res.longitude))
        })
      },
      fail: reject
    })
  })
}

module.exports = {
  getCurrentLocation,
  reverseGeocode,
  fallbackByCoordinate,
  normalizeLocation,
  SHANGHAI_DEMO_LOCATION
}
