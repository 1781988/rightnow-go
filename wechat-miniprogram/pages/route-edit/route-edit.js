const api = require('../../utils/api')
const storage = require('../../utils/storage')

Page({
  data: {
    route: null
  },

  onLoad() {
    const route = storage.get('current_route')
    if (!route) {
      wx.redirectTo({ url: '/pages/index/index' })
      return
    }
    this.setData({ route })
  },

  persist(route) {
    storage.set('current_route', route)
    this.setData({ route })
  },

  moveUp(e) {
    const index = e.currentTarget.dataset.index
    if (index === 0) return
    const route = this.data.route
    const timeline = route.timeline.slice()
    const item = timeline.splice(index, 1)[0]
    timeline.splice(index - 1, 0, item)
    timeline.forEach((stop, stopIndex) => { stop.order = stopIndex + 1 })
    route.timeline = timeline
    this.persist(route)
  },

  moveDown(e) {
    const index = e.currentTarget.dataset.index
    const route = this.data.route
    if (index >= route.timeline.length - 1) return
    const timeline = route.timeline.slice()
    const item = timeline.splice(index, 1)[0]
    timeline.splice(index + 1, 0, item)
    timeline.forEach((stop, stopIndex) => { stop.order = stopIndex + 1 })
    route.timeline = timeline
    this.persist(route)
  },

  removeStop(e) {
    const index = e.currentTarget.dataset.index
    const route = this.data.route
    route.timeline = route.timeline.filter((_, itemIndex) => itemIndex !== index)
    route.timeline.forEach((stop, stopIndex) => { stop.order = stopIndex + 1 })
    this.persist(route)
  },

  async replaceStop(e) {
    const order = e.currentTarget.dataset.order
    wx.showLoading({ title: '替换中' })
    try {
      const route = await api.post('/route/replace_poi', {
        route_id: this.data.route.route_id,
        target_order: order,
        reason: '编辑页替换'
      })
      this.persist(route)
    } finally {
      wx.hideLoading()
    }
  },

  recalc() {
    storage.set('current_route', this.data.route)
    wx.redirectTo({ url: '/pages/route-result/route-result' })
  }
})
