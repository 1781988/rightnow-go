const api = require('../../utils/api')
const storage = require('../../utils/storage')

Page({
  data: {
    intent: null,
    loading: false,
    paceOptions: [
      { label: '轻松', value: 'relaxed' },
      { label: '紧凑', value: 'compact' }
    ],
    transportOptions: [
      { label: '步行优先', value: 'walking_first' },
      { label: '打车优先', value: 'taxi_first' }
    ]
  },

  onLoad() {
    const intent = storage.get('current_intent')
    if (!intent) {
      wx.redirectTo({ url: '/pages/index/index' })
      return
    }
    this.setData({ intent })
  },

  updateField(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`intent.${field}`]: e.detail.value
    })
  },

  selectPace(e) {
    this.setData({ 'intent.pace': e.currentTarget.dataset.value })
  },

  selectTransport(e) {
    this.setData({ 'intent.transport_preference': e.currentTarget.dataset.value })
  },

  removePreference(e) {
    const index = e.currentTarget.dataset.index
    const preferences = this.data.intent.preferences.filter((_, itemIndex) => itemIndex !== index)
    this.setData({ 'intent.preferences': preferences })
  },

  removeCategory(e) {
    const index = e.currentTarget.dataset.index
    const categories = this.data.intent.required_categories.filter((_, itemIndex) => itemIndex !== index)
    this.setData({ 'intent.required_categories': categories })
  },

  async generateRoute() {
    this.setData({ loading: true })
    wx.showLoading({ title: '生成路线中' })
    try {
      storage.set('current_intent', this.data.intent)
      const route = await api.post('/route/generate', {
        intent: this.data.intent,
        start_location: storage.get('last_location')
      })
      storage.set('current_route', route)
      storage.push('route_history', route, 10)
      wx.redirectTo({ url: '/pages/route-result/route-result' })
    } finally {
      wx.hideLoading()
      this.setData({ loading: false })
    }
  }
})
