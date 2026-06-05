function get(key, fallback) {
  const value = wx.getStorageSync(key)
  return value || fallback
}

function set(key, value) {
  wx.setStorageSync(key, value)
  return value
}

function push(key, value, limit) {
  const list = get(key, [])
  const next = [value].concat(list.filter((item) => item.route_id !== value.route_id))
  return set(key, next.slice(0, limit || 20))
}

module.exports = {
  get,
  set,
  push
}

