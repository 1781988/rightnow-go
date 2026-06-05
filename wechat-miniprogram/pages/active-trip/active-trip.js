const api = require('../../utils/api')
const locationUtil = require('../../utils/location')
const storage = require('../../utils/storage')

Page({
  data: {
    route: null,
    tripState: null,
    currentStop: null,
    nextStop: null,
    progressText: '',
    triggers: ['我累了', '下雨了', '想省钱', '提前吃饭', '想换室内', '附近随便逛逛']
  },

  onLoad() {
    const route = storage.get('current_route')
    if (!route) {
      wx.redirectTo({ url: '/pages/index/index' })
      return
    }
    const savedState = storage.get('trip_state', null)
    const tripState = savedState && savedState.route_id === route.route_id
      ? savedState
      : { route_id: route.route_id, currentIndex: 0, status: 'started', updatedAt: Date.now() }
    this.setTrip(route, tripState)
  },

  setTrip(route, tripState) {
    const timeline = route.timeline || []
    const currentIndex = Math.min(Math.max(tripState.currentIndex || 0, 0), Math.max(0, timeline.length - 1))
    const currentStop = timeline[currentIndex] || null
    const nextStop = timeline[currentIndex + 1] || null
    route.dynamic_status = route.dynamic_status || {}
    if (!route.dynamic_status.location_locked) {
      route.dynamic_status.current_location = currentStop ? currentStop.poi.name : route.dynamic_status.current_location
    }
    route.dynamic_status.next_stop = nextStop ? nextStop.poi.name : '已到最后一站'
    const nextState = Object.assign({}, tripState, { currentIndex, updatedAt: Date.now() })
    storage.set('trip_state', nextState)
    storage.set('current_route', route)
    this.setData({
      route,
      tripState: nextState,
      currentStop,
      nextStop,
      progressText: timeline.length ? `${currentIndex + 1}/${timeline.length}` : '0/0'
    })
  },

  advanceStop() {
    const timeline = this.data.route.timeline || []
    if (!timeline.length) return
    if (this.data.tripState.currentIndex >= timeline.length - 1) {
      wx.showModal({
        title: '已经到最后一站',
        content: '可以结束行程，系统会把这次路线写入历史记录和偏好画像。',
        showCancel: false,
        confirmText: '知道了'
      })
      return
    }
    const nextState = Object.assign({}, this.data.tripState, {
      currentIndex: this.data.tripState.currentIndex + 1,
      status: 'moving'
    })
    this.setTrip(this.data.route, nextState)
    wx.showToast({ title: '已切换到下一站', icon: 'none' })
  },

  markArrived() {
    const currentStop = this.data.currentStop
    if (!currentStop) return
    const nextState = Object.assign({}, this.data.tripState, { status: 'arrived' })
    this.setTrip(this.data.route, nextState)
    wx.showToast({ title: `已到达${currentStop.poi.name}`, icon: 'none' })
  },

  async refreshLocation() {
    try {
      const location = await locationUtil.getCurrentLocation()
      const route = this.data.route
      route.dynamic_status = route.dynamic_status || {}
      route.dynamic_status.current_location = location.name
      route.dynamic_status.current_latitude = location.latitude
      route.dynamic_status.current_longitude = location.longitude
      route.dynamic_status.last_location_update = '刚刚'
      route.dynamic_status.location_locked = true
      storage.set('last_location', location)
      this.setTrip(route, this.data.tripState)
      wx.showToast({ title: '已刷新当前位置', icon: 'none' })
    } catch (e) {
      wx.showToast({ title: '定位失败，可继续手动切换站点', icon: 'none' })
    }
  },

  async adjust(e) {
    const trigger = e.currentTarget.dataset.trigger
    wx.showLoading({ title: '动态调整中' })
    try {
      const route = await api.post('/route/dynamic_adjust', {
        route_id: this.data.route.route_id,
        trigger,
        current_order: this.data.tripState.currentIndex + 1,
        current_location: storage.get('last_location')
      })
      this.setTrip(route, this.data.tripState)
      wx.showToast({ title: '已调整', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  finishTrip() {
    storage.push('route_history', this.data.route, 10)
    storage.set('trip_state', null)
    wx.redirectTo({ url: '/pages/my-routes/my-routes' })
  }
})
