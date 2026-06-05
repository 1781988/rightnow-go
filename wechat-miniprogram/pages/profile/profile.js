const storage = require('../../utils/storage')

Page({
  data: {
    profile: {
      areas: ['人民广场', '静安寺', '武康路'],
      categories: ['街区', '本帮菜', '小酒馆'],
      tastes: ['海派风情', '拍照好看', '不排队'],
      budget: '人均 200 元左右',
      pace: '轻松',
      transport: '步行优先',
      dislikes: ['排队久', '太吵']
    }
  },

  onLoad() {
    const route = storage.get('current_route')
    if (route && route.preference_profile) {
      this.setData({
        'profile.categories': route.preference_profile.preferred_categories || this.data.profile.categories,
        'profile.tastes': route.preference_profile.preferred_scene_tags || this.data.profile.tastes,
        'profile.budget': route.preference_profile.budget_range || this.data.profile.budget,
        route
      })
    }
  },

  saveProfile() {
    storage.set('user_preference', this.data.profile)
    wx.showToast({ title: '偏好已保存', icon: 'none' })
  }
})
