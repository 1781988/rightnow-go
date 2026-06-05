const api = require('../../utils/api')
const locationUtil = require('../../utils/location')
const storage = require('../../utils/storage')

const app = getApp()
const scenePrompts = {
  '情侣约会': '今天下午想和对象在附近逛逛，想拍照好看一点，晚上吃人均200左右的餐厅或小酒馆，不想太累。',
  '周末 citywalk': '周末想在当前位置附近走一条本地人 citywalk，有小吃、街区和夜景，预算别太高。',
  '雨天室内': '今天下雨，想找一个室内约会路线，有咖啡、展览和晚餐。',
  '带娃放电': '周六下午想带孩子在附近出去玩，不要太累，最好有室内场所，吃饭适合小朋友。',
  '特种兵一日游': '明天想在当前城市一天多打卡几个地方，预算不高，路线紧凑一点。',
  '本地人路线': '想走一条少游客、本地人会去的路线，有早市、小吃、书店和晚餐。',
  '下午茶 + 晚餐': '下午想在附近吃点甜品，晚上吃一顿氛围好的人均200左右晚餐，不想太累。',
  '展览 + 咖啡': '想在附近看展览再喝咖啡，路线要轻松，适合拍照。'
}

const warmLines = [
  '慢慢说也没关系，好的路线会等你想清楚。',
  '把想去的地方交给路书，把今天交给自己。',
  '不用做满攻略，先说出你想要的感觉。',
  '一条好路线，应该少一点纠结，多一点抵达。',
  '城市很大，今天只需要走适合你的那一段。'
]

function formatToday() {
  const date = new Date()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${weekdays[date.getDay()]}`
}

function locationToAnchor(location) {
  const text = `${location && location.name || ''}${location && location.address || ''}`
  const anchors = ['人民广场', '南京东路', '外滩', '陆家嘴', '静安寺', '张园', '新天地', '思南公馆', '武康路', '安福路', '徐家汇', '豫园', '前滩', '虹口']
  const matched = anchors.find((item) => text.indexOf(item) > -1)
  return matched || (location && (location.landmark || location.district || location.city || location.name)) || '当前位置'
}

Page({
  data: {
    userInput: '',
    city: '上海市',
    location: null,
    selectedScene: '情侣约会',
    startTime: '15:00',
    endTime: '21:00',
    budgetPerPerson: 200,
    companion: '情侣',
    loading: false,
    todayText: '',
    warmLine: '',
    inputPlaceholder: '可以输入关键词：附近、商圈、地标、拍照、人均200、不排队、不想太累、雨天室内、带娃、夜景',
    scenes: ['情侣约会', '周末 citywalk', '雨天室内', '带娃放电', '特种兵一日游', '本地人路线', '下午茶 + 晚餐', '展览 + 咖啡'],
    budgets: [100, 150, 200, 300],
    companions: ['情侣', '朋友', '亲子', '独自']
  },

  onLoad() {
    const savedLocation = storage.get('last_location', app.globalData.fallbackLocation)
    const location = locationUtil.normalizeLocation(savedLocation)
    const warmLine = warmLines[Math.floor(Math.random() * warmLines.length)]
    this.setData({
      location,
      city: storage.get('last_city', location.city || '上海市'),
      userInput: '',
      todayText: formatToday(),
      warmLine
    })
    this.tryGetLocation()
  },

  async tryGetLocation() {
    try {
      const location = await locationUtil.getCurrentLocation()
      storage.set('last_location', location)
      storage.set('last_city', location.city)
      this.setData({ location, city: location.city })
      wx.showToast({ title: '已识别当前位置', icon: 'none' })
    } catch (e) {
      const location = locationUtil.SHANGHAI_DEMO_LOCATION
      storage.set('last_location', location)
      storage.set('last_city', location.city)
      this.setData({ location, city: location.city })
      wx.showToast({ title: '已使用上海演示位置', icon: 'none' })
    }
  },

  onInput(e) {
    this.setData({ userInput: e.detail.value })
  },

  onTimeChange(e) {
    this.setData({ startTime: e.detail.value })
  },

  onEndTimeChange(e) {
    this.setData({ endTime: e.detail.value })
  },

  selectScene(e) {
    const selectedScene = e.currentTarget.dataset.value
    this.setData({
      selectedScene,
      userInput: scenePrompts[selectedScene] || this.data.userInput
    })
  },

  selectBudget(e) {
    this.setData({ budgetPerPerson: Number(e.currentTarget.dataset.value) })
  },

  selectCompanion(e) {
    this.setData({ companion: e.currentTarget.dataset.value })
  },

  detectControlConflicts() {
    const text = this.data.userInput
    const budgetMatch = text.match(/人均\s*(\d+)|(\d+)\s*左右|预算\s*(\d+)|(\d+)\s*元/)
    const inputBudget = budgetMatch ? Number(budgetMatch.slice(1).find(Boolean)) : null
    const companionKeywords = [
      { value: '情侣', keywords: ['女朋友', '男朋友', '情侣', '约会', '对象'] },
      { value: '亲子', keywords: ['孩子', '小朋友', '带娃', '亲子'] },
      { value: '朋友', keywords: ['朋友', '同事', '同学'] },
      { value: '独自', keywords: ['一个人', '独自', '自己'] }
    ]
    const inputCompanion = companionKeywords.find((item) => item.keywords.some((keyword) => text.indexOf(keyword) > -1))
    const conflicts = []
    if (inputBudget && inputBudget !== this.data.budgetPerPerson) {
      conflicts.push(`输入里写了人均${inputBudget}元，预算按钮选了${this.data.budgetPerPerson}元`)
    }
    if (inputCompanion && inputCompanion.value !== this.data.companion) {
      conflicts.push(`输入里像是${inputCompanion.value}出行，同行按钮选了${this.data.companion}`)
    }
    return { conflicts, inputBudget, inputCompanion: inputCompanion && inputCompanion.value }
  },

  confirmControlOverride() {
    const result = this.detectControlConflicts()
    if (!result.conflicts.length) return Promise.resolve(false)
    return new Promise((resolve) => {
      wx.showModal({
        title: '发现条件不一致',
        content: `${result.conflicts.join('；')}。是否以按钮选择为准？`,
        confirmText: '用按钮',
        cancelText: '用输入',
        success: (res) => resolve(Boolean(res.confirm)),
        fail: () => resolve(false)
      })
    })
  },

  async generateIntent() {
    if (!this.data.userInput.trim()) {
      wx.showToast({ title: '请输入出行需求', icon: 'none' })
      return
    }
    if (!this.data.location || !this.data.location.city || !this.data.location.latitude || !this.data.location.longitude) {
      const location = locationUtil.SHANGHAI_DEMO_LOCATION
      storage.set('last_location', location)
      storage.set('last_city', location.city)
      this.setData({ location, city: location.city })
    }
    this.setData({ loading: true })
    wx.showLoading({ title: 'AI解析中' })
    try {
      storage.set('last_input', this.data.userInput)
      const result = this.detectControlConflicts()
      const useControls = await this.confirmControlOverride()
      const intent = await api.post('/intent/parse', {
        user_input: this.data.userInput,
        city: this.data.city,
        location: this.data.location,
        selected_scene: this.data.selectedScene,
        start_time: this.data.startTime,
        end_time: this.data.endTime,
        budget_per_person: this.data.budgetPerPerson,
        companion: this.data.companion,
        use_control_overrides: useControls
      })
      intent.start_time = this.data.startTime || intent.start_time
      intent.end_time = this.data.endTime || intent.end_time
      intent.location_anchor = locationToAnchor(this.data.location)
      intent.start_location = this.data.location
      if (useControls || !result.inputBudget) {
        intent.budget_per_person = this.data.budgetPerPerson || intent.budget_per_person
      }
      if (useControls || !result.inputCompanion) {
        intent.companions = [this.data.companion]
      }
      intent.scenario = intent.scenario || this.data.selectedScene
      intent.source_controls = {
        selected_scene: this.data.selectedScene,
        budget_per_person: this.data.budgetPerPerson,
        companion: this.data.companion,
        use_control_overrides: useControls
      }
      storage.set('current_intent', intent)
      wx.navigateTo({ url: '/pages/intent-confirm/intent-confirm' })
    } finally {
      wx.hideLoading()
      this.setData({ loading: false })
    }
  }
})
