const storage = require('../../utils/storage')

Page({
  data: {
    poi: null
  },

  onLoad() {
    const poi = storage.get('current_poi')
    if (!poi) {
      wx.navigateBack()
      return
    }
    this.setData({ poi })
  },

  openLocation() {
    wx.openLocation({
      latitude: this.data.poi.latitude,
      longitude: this.data.poi.longitude,
      name: this.data.poi.name,
      address: this.data.poi.address,
      scale: 18
    })
  },

  useThisPoi() {
    wx.showToast({ title: '可在编辑页换成这家', icon: 'none' })
  }
})
