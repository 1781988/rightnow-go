const storage = require('../../utils/storage')

Page({
  data: {
    route: null,
    selected: null
  },

  onLoad() {
    const route = storage.get('current_route')
    if (!route) {
      wx.redirectTo({ url: '/pages/index/index' })
      return
    }
    this.setData({ route, selected: route.timeline[0] })
  },

  markerTap(e) {
    const order = e.detail.markerId
    const selected = this.data.route.timeline.find((item) => item.order === order)
    this.setData({ selected })
  },

  selectStop(e) {
    const index = e.currentTarget.dataset.index
    this.setData({ selected: this.data.route.timeline[index] })
  },

  openLocation() {
    const poi = this.data.selected.poi
    wx.openLocation({
      latitude: poi.latitude,
      longitude: poi.longitude,
      name: poi.name,
      address: poi.address,
      scale: 18
    })
  }
})
