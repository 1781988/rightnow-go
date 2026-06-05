const api = require('../../utils/api')
const storage = require('../../utils/storage')

Page({
  data: {
    route: null,
    loadingOrder: 0,
    posterVisible: false,
    posterPath: '',
    posterQuote: '',
    posterStops: []
  },

  onShow() {
    const route = storage.get('current_route')
    if (!route) {
      wx.redirectTo({ url: '/pages/index/index' })
      return
    }
    this.setData({ route })
  },

  goMap() {
    wx.navigateTo({ url: '/pages/route-map/route-map' })
  },

  goEdit() {
    wx.navigateTo({ url: '/pages/route-edit/route-edit' })
  },

  goActiveTrip() {
    storage.set('trip_state', {
      route_id: this.data.route.route_id,
      currentIndex: 0,
      status: 'started',
      updatedAt: Date.now()
    })
    wx.navigateTo({ url: '/pages/active-trip/active-trip' })
  },

  goDetail(e) {
    const index = e.currentTarget.dataset.index
    storage.set('current_poi', this.data.route.timeline[index].poi)
    wx.navigateTo({ url: '/pages/poi-detail/poi-detail' })
  },

  async replacePoi(e) {
    const order = e.currentTarget.dataset.order
    this.setData({ loadingOrder: order })
    try {
      const route = await api.post('/route/replace_poi', {
        route_id: this.data.route.route_id,
        target_order: order,
        reason: '用户想换一家'
      })
      storage.set('current_route', route)
      this.setData({ route })
      wx.showToast({ title: '已换一家', icon: 'none' })
    } finally {
      this.setData({ loadingOrder: 0 })
    }
  },

  async regenerate() {
    wx.showLoading({ title: '重新规划中' })
    try {
      const route = await api.post('/route/generate', {
        intent: this.data.route.intent,
        start_location: storage.get('last_location')
      })
      storage.set('current_route', route)
      storage.push('route_history', route, 10)
      this.setData({ route })
    } finally {
      wx.hideLoading()
    }
  },

  saveRoute() {
    storage.push('saved_routes', this.data.route, 20)
    wx.showModal({
      title: '路线已保存',
      content: '已加入“我的路线”，后续可以继续查看、复用或作为偏好画像参考。',
      showCancel: false,
      confirmText: '知道了'
    })
  },

  serviceTap(e) {
    wx.showToast({ title: e.currentTarget.dataset.name + '已加入路线包', icon: 'none' })
  },

  shareRoute() {
    this.buildPoster()
  },

  closePoster() {
    this.setData({ posterVisible: false })
  },

  buildPoster() {
    const quotes = [
      '把今天走慢一点，把喜欢留久一点。',
      '好的路线，是城市递来的一封温柔信。',
      '少一点纠结，多一点抵达。',
      '在熟悉的城市里，也要认真遇见新风景。'
    ]
    const quote = quotes[Math.floor(Math.random() * quotes.length)]
    const route = this.data.route
    const stops = (route.timeline || []).slice(0, 5).map((item) => item.poi.name)
    this.setData({
      posterVisible: true,
      posterQuote: quote,
      posterStops: stops
    })
    wx.nextTick(() => this.drawPoster(quote, stops))
  },

  drawPoster(quote, stops) {
    const route = this.data.route
    const ctx = wx.createCanvasContext('sharePoster', this)
    const width = 640
    const height = 900
    ctx.setFillStyle('#fff8df')
    ctx.fillRect(0, 0, width, height)

    ctx.setFillStyle('#ffd84d')
    ctx.beginPath()
    ctx.arc(96, 92, 58, 0, Math.PI * 2)
    ctx.fill()
    ctx.setFillStyle('#ffb84a')
    ctx.beginPath()
    ctx.arc(540, 150, 88, 0, Math.PI * 2)
    ctx.fill()
    ctx.setFillStyle('#f2efe8')
    ctx.beginPath()
    ctx.arc(560, 760, 130, 0, Math.PI * 2)
    ctx.fill()

    ctx.setFillStyle('#1f1a13')
    ctx.setFontSize(42)
    ctx.setTextAlign('left')
    ctx.fillText('即刻路书', 58, 76)
    ctx.setFontSize(24)
    ctx.setFillStyle('#7a6634')
    ctx.fillText('AI 生成的城市路线分享卡', 58, 116)

    ctx.setFillStyle('#1f1a13')
    ctx.setFontSize(36)
    this.wrapText(ctx, route.summary.title || '今日路线', 58, 190, 520, 44, 2)

    ctx.setFillStyle('#fff')
    this.roundRect(ctx, 58, 246, 524, 132, 24)
    ctx.fill()
    ctx.setFillStyle('#6b541b')
    ctx.setFontSize(25)
    this.wrapText(ctx, quote, 86, 296, 468, 36, 2)

    ctx.setFillStyle('#1f1a13')
    ctx.setFontSize(28)
    ctx.fillText('路线站点', 58, 430)
    stops.forEach((name, index) => {
      const y = 486 + index * 78
      ctx.setFillStyle(index % 2 === 0 ? '#fff' : '#fff3cb')
      this.roundRect(ctx, 58, y - 42, 524, 58, 20)
      ctx.fill()
      ctx.setFillStyle('#ffd84d')
      ctx.beginPath()
      ctx.arc(92, y - 12, 18, 0, Math.PI * 2)
      ctx.fill()
      ctx.setFillStyle('#1f1a13')
      ctx.setFontSize(22)
      ctx.setTextAlign('center')
      ctx.fillText(String(index + 1), 92, y - 4)
      ctx.setTextAlign('left')
      ctx.setFontSize(27)
      ctx.fillText(name, 126, y - 2)
      if (index < stops.length - 1) {
        ctx.setStrokeStyle('#d7c28a')
        ctx.setLineWidth(4)
        ctx.beginPath()
        ctx.moveTo(92, y + 10)
        ctx.lineTo(92, y + 36)
        ctx.stroke()
      }
    })

    ctx.setFillStyle('#1f1a13')
    ctx.setFontSize(24)
    ctx.fillText(`预计 ${route.summary.total_duration_minutes} 分钟 · 人均 ${route.summary.total_cost_estimated} 元`, 58, 812)
    ctx.setFillStyle('#7a6634')
    ctx.setFontSize(22)
    ctx.fillText('分享给好友，一起把想法变成能走的路线', 58, 852)

    ctx.draw(false, () => {
      wx.canvasToTempFilePath({
        canvasId: 'sharePoster',
        width,
        height,
        destWidth: width * 2,
        destHeight: height * 2,
        success: (res) => this.setData({ posterPath: res.tempFilePath }),
        fail: () => wx.showToast({ title: '海报生成失败', icon: 'none' })
      }, this)
    })
  },

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  },

  wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const chars = String(text).split('')
    let line = ''
    let lineCount = 0
    for (let i = 0; i < chars.length; i += 1) {
      const testLine = line + chars[i]
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, y + lineCount * lineHeight)
        line = chars[i]
        lineCount += 1
        if (lineCount >= maxLines) return
      } else {
        line = testLine
      }
    }
    if (line && lineCount < maxLines) {
      ctx.fillText(line, x, y + lineCount * lineHeight)
    }
  },

  previewPoster() {
    if (!this.data.posterPath) return
    wx.previewImage({ urls: [this.data.posterPath] })
  },

  savePoster() {
    if (!this.data.posterPath) {
      wx.showToast({ title: '海报生成中', icon: 'none' })
      return
    }
    wx.saveImageToPhotosAlbum({
      filePath: this.data.posterPath,
      success: () => wx.showToast({ title: '已保存图片', icon: 'none' }),
      fail: () => wx.showToast({ title: '保存失败，请检查权限', icon: 'none' })
    })
  },

  onShareAppMessage() {
    const route = this.data.route || {}
    return {
      title: route.summary && route.summary.title || '我生成了一条城市路线',
      path: '/pages/index/index',
      imageUrl: this.data.posterPath || ''
    }
  }
})
