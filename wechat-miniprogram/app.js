App({
  onLaunch() {
    const demoLocation = this.globalData.fallbackLocation
    const savedLocation = wx.getStorageSync('last_location')
    if (!savedLocation || !savedLocation.city || savedLocation.name === '定位未完成' || savedLocation.name === '定位中') {
      wx.setStorageSync('last_location', demoLocation)
      wx.setStorageSync('last_city', demoLocation.city)
    }
  },

  globalData: {
    city: '上海市',
    fallbackLocation: {
      name: '人民广场附近',
      city: '上海市',
      district: '黄浦区',
      landmark: '人民广场附近',
      address: '上海市黄浦区人民广场附近',
      latitude: 31.2317,
      longitude: 121.4752,
      source: 'demo_shanghai_default'
    }
  }
})
