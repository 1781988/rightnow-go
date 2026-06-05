const storage = require('../../utils/storage')

Page({
  data: {
    routes: []
  },

  onShow() {
    const saved = storage.get('saved_routes', [])
    const history = storage.get('route_history', [])
    this.setData({ routes: saved.concat(history) })
  },

  reuseRoute(e) {
    const index = e.currentTarget.dataset.index
    storage.set('current_route', this.data.routes[index])
    wx.navigateTo({ url: '/pages/route-result/route-result' })
  },

  removeRoute(e) {
    const index = e.currentTarget.dataset.index
    const routes = this.data.routes.filter((_, itemIndex) => itemIndex !== index)
    storage.set('saved_routes', routes)
    this.setData({ routes })
  },

  goProfile() {
    wx.navigateTo({ url: '/pages/profile/profile' })
  }
})
