const poiRecords = [
  ['武康路历史文化名街', '徐汇区武康路', '徐汇区', 121.4376, 31.205, '街区', '街区', 0, 4.8, '00:00-23:59', 70, 0, false, 'normal', ['梧桐街区', '拍照好看', 'citywalk', '海派风情'], ['情侣', '朋友', '本地人路线', '轻松'], ['周末人多']],
  ['武康大楼', '淮海中路1850号', '徐汇区', 121.4382, 31.2047, '景点', '街区', 0, 4.7, '00:00-23:59', 35, 8, false, 'busy', ['地标', '拍照好看', '海派建筑', '出片'], ['情侣', '朋友', 'citywalk'], ['游客较多']],
  ['安福路街区', '徐汇区安福路', '徐汇区', 121.4431, 31.2135, '街区', '街区', 80, 4.6, '10:00-22:00', 70, 18, false, 'busy', ['咖啡', '买手店', '文艺', '梧桐街区'], ['情侣', '朋友', '本地人路线'], ['排队久', '略吵']],
  ['上海话剧艺术中心', '安福路288号', '徐汇区', 121.4442, 31.2132, '文化', '展览', 120, 4.6, '10:00-21:30', 90, 12, true, 'normal', ['室内', '戏剧', '文艺', '雨天友好'], ['情侣', '朋友', '室内'], ['热门场次难买']],
  ['永康路咖啡街', '徐汇区永康路', '徐汇区', 121.4528, 31.2151, '餐饮', '咖啡', 65, 4.5, '09:00-22:30', 55, 14, false, 'normal', ['咖啡', '休息点', '街边座', '轻松'], ['情侣', '朋友', '雨天友好'], ['略吵']],
  ['衡山路小酒馆', '衡山路沿线', '徐汇区', 121.4467, 31.2058, '餐饮', '小酒馆', 180, 4.5, '17:30-01:00', 90, 20, true, 'busy', ['小酒馆', '微醺', '约会', '夜生活'], ['情侣', '朋友', '晚餐'], ['价格较高', '略吵']],
  ['静安寺', '南京西路1686号', '静安区', 121.4453, 31.2235, '景点', '街区', 50, 4.7, '07:30-17:00', 60, 18, true, 'busy', ['地标', '祈福', '商圈', '拍照好看'], ['情侣', '亲子', '朋友'], ['游客较多']],
  ['张园', '茂名北路188弄', '静安区', 121.4606, 31.2287, '街区', '街区', 0, 4.6, '10:00-22:00', 80, 16, false, 'busy', ['石库门', '海派风情', '展陈', '拍照好看'], ['情侣', '朋友', 'citywalk'], ['周末人多']],
  ['兴业太古汇', '南京西路789号', '静安区', 121.4614, 31.2292, '商圈', '商场', 160, 4.6, '10:00-22:00', 75, 5, true, 'normal', ['室内', '购物', '雨天友好', '餐饮集中'], ['情侣', '朋友', '亲子'], ['商场同质化']],
  ['新天地', '黄浦区太仓路181弄', '黄浦区', 121.4753, 31.2196, '街区', '街区', 120, 4.7, '10:00-23:00', 80, 12, true, 'normal', ['石库门', '夜景', '餐酒吧', '海派风情'], ['情侣', '朋友', '夜生活'], ['价格较高']],
  ['思南公馆', '复兴中路523号', '黄浦区', 121.4668, 31.2147, '街区', '街区', 0, 4.6, '00:00-23:59', 65, 4, false, 'normal', ['花园洋房', '安静', '拍照好看', '文艺'], ['情侣', '朋友', '慢节奏'], []],
  ['上海博物馆东馆', '世纪大道1952号', '浦东新区', 121.5442, 31.2247, '文化', '展览', 0, 4.8, '10:00-18:00', 120, 20, true, 'busy', ['室内', '展览', '亲子', '雨天友好'], ['亲子', '朋友', '室内'], ['闭馆较早', '排队久']],
  ['陆家嘴中心绿地', '陆家嘴环路717号', '浦东新区', 121.5015, 31.2397, '景点', '公园', 0, 4.5, '00:00-23:59', 45, 0, false, 'normal', ['城市绿地', '休息点', '轻松', '地标'], ['情侣', '亲子', '朋友'], []],
  ['东方明珠', '世纪大道1号', '浦东新区', 121.4998, 31.2397, '景点', '夜景', 220, 4.6, '09:00-21:00', 120, 30, true, 'busy', ['地标', '城市俯瞰', '夜景', '亲子'], ['情侣', '亲子', '朋友'], ['排队久', '价格较高']],
  ['上海中心大厦观光厅', '银城中路501号', '浦东新区', 121.501, 31.2355, '景点', '夜景', 180, 4.6, '08:30-22:00', 90, 26, true, 'busy', ['城市俯瞰', '夜景', '地标', '拍照好看'], ['情侣', '朋友', '特种兵'], ['价格较高']],
  ['外滩观景平台', '中山东一路', '黄浦区', 121.4902, 31.2393, '景点', '夜景', 0, 4.9, '00:00-23:59', 70, 0, false, 'busy', ['万国建筑', '夜景', '江景', '地标'], ['情侣', '朋友', 'citywalk'], ['游客较多', '风大']],
  ['南京东路步行街', '南京东路', '黄浦区', 121.4813, 31.2385, '商圈', '街区', 60, 4.5, '00:00-23:59', 80, 10, false, 'busy', ['商圈', '小吃', '夜景', '购物'], ['朋友', '亲子', '特种兵'], ['游客较多', '略吵']],
  ['人民广场', '人民大道', '黄浦区', 121.4752, 31.2317, '景点', '公园', 0, 4.5, '00:00-23:59', 45, 0, false, 'normal', ['交通方便', '城市中心', '休息点', '公园'], ['朋友', '亲子', '轻松'], []],
  ['上海当代艺术博物馆', '花园港路200号', '黄浦区', 121.4832, 31.2078, '文化', '展览', 80, 4.6, '11:00-19:00', 100, 14, true, 'normal', ['展览', '室内', '江景', '文艺'], ['情侣', '朋友', '雨天友好'], ['热门展排队']],
  ['田子坊', '泰康路210弄', '黄浦区', 121.4691, 31.2101, '街区', '小吃', 80, 4.2, '10:00-22:00', 75, 18, false, 'busy', ['弄堂', '小吃', '伴手礼', '游客友好'], ['朋友', '亲子', 'citywalk'], ['游客较多', '略吵']],
  ['豫园商城', '福佑路168号', '黄浦区', 121.492, 31.2272, '商圈', '小吃', 90, 4.5, '09:00-22:00', 90, 26, true, 'busy', ['小吃', '江南园林', '伴手礼', '夜景'], ['亲子', '朋友', '特种兵'], ['排队久', '游客较多']],
  ['南翔馒头店', '豫园路85号', '黄浦区', 121.4916, 31.227, '餐饮', '小吃', 60, 4.4, '09:00-21:00', 50, 28, false, 'busy', ['小笼包', '老字号', '小吃', '上海经典'], ['朋友', '亲子'], ['排队久']],
  ['光明邨大酒家', '淮海中路588号', '黄浦区', 121.4682, 31.2222, '餐饮', '晚餐', 95, 4.5, '10:30-21:00', 75, 22, true, 'busy', ['本帮菜', '老字号', '上海经典', '性价比'], ['朋友', '亲子', '晚餐'], ['排队久', '略吵']],
  ['老吉士酒家', '天平路41号', '徐汇区', 121.4434, 31.2087, '餐饮', '晚餐', 260, 4.6, '11:00-22:00', 100, 18, true, 'normal', ['本帮菜', '约会', '老上海', '仪式感'], ['情侣', '晚餐'], ['价格较高']],
  ['苏小柳点心', '淮海中路商圈', '黄浦区', 121.4701, 31.2228, '餐饮', '下午茶', 85, 4.5, '10:00-22:00', 55, 16, true, 'normal', ['点心', '甜品', '休息点', '本帮小吃'], ['情侣', '朋友', '亲子'], []],
  ['M Stand安福路店', '安福路商圈', '徐汇区', 121.4436, 31.2138, '餐饮', '咖啡', 58, 4.5, '08:00-22:00', 45, 12, false, 'normal', ['咖啡', '拍照好看', '休息点', '文艺'], ['情侣', '朋友'], ['周末排队']],
  ['前滩太古里', '东育路500弄', '浦东新区', 121.4724, 31.1531, '商圈', '商场', 150, 4.6, '10:00-22:00', 100, 8, true, 'normal', ['室内', '购物', '餐饮集中', '亲子'], ['情侣', '亲子', '雨天友好'], []],
  ['徐家汇书院', '漕溪北路158号', '徐汇区', 121.4367, 31.1909, '文化', '书店', 0, 4.8, '09:00-21:00', 70, 6, false, 'normal', ['书店', '安静', '室内', '文艺'], ['独自', '情侣', '朋友'], []],
  ['徐家汇公园', '肇嘉浜路889号', '徐汇区', 121.4355, 31.2008, '景点', '公园', 0, 4.5, '05:00-22:00', 50, 0, false, 'normal', ['公园', '休息点', '轻松', '亲子'], ['亲子', '情侣', '慢节奏'], []],
  ['M50创意园', '莫干山路50号', '普陀区', 121.4501, 31.2496, '文化', '展览', 40, 4.5, '10:00-18:00', 90, 8, false, 'normal', ['展览', '涂鸦', '文艺', '小众'], ['朋友', '情侣', 'citywalk'], ['闭馆较早']],
  ['上海自然博物馆', '北京西路510号', '静安区', 121.4625, 31.236, '文化', '亲子', 30, 4.8, '09:00-17:00', 150, 30, true, 'busy', ['亲子', '室内', '科普', '雨天友好'], ['亲子', '朋友'], ['排队久', '闭馆较早']],
  ['甜爱路', '虹口区甜爱路', '虹口区', 121.484, 31.2682, '街区', '街区', 0, 4.4, '00:00-23:59', 45, 2, false, 'normal', ['小众', '街拍', '情侣', '安静'], ['情侣', '朋友'], []],
  ['1933老场坊', '溧阳路611号', '虹口区', 121.4912, 31.2578, '文化', '展览', 30, 4.4, '09:00-21:00', 70, 6, false, 'normal', ['建筑', '拍照好看', '小众', '室内'], ['情侣', '朋友', '雨天友好'], []],
  ['北外滩滨江绿地', '东大名路沿线', '虹口区', 121.5054, 31.2528, '景点', '夜景', 0, 4.7, '00:00-23:59', 60, 0, false, 'normal', ['江景', '夜景', '小众', '轻松'], ['情侣', '朋友', 'citywalk'], ['风大']],
  ['龙华会', '龙华路商圈', '徐汇区', 121.4526, 31.1728, '商圈', '商场', 120, 4.5, '10:00-22:00', 80, 6, true, 'normal', ['室内', '餐饮集中', '雨天友好', '休息点'], ['情侣', '亲子', '朋友'], []],
  ['上海植物园', '龙吴路1111号', '徐汇区', 121.4398, 31.1476, '景点', '公园', 15, 4.6, '07:00-17:00', 120, 10, true, 'normal', ['自然', '亲子', '拍照好看', '慢节奏'], ['亲子', '情侣', '朋友'], ['较远']]
]

const pois = poiRecords.map((record, index) => {
  const [name, address, district, longitude, latitude, categoryLevel1, categoryLevel2, avgPrice, score, openingHours, stay, queue, booking, status, aiTags, sceneTags, negativeTags] = record
  return {
    poi_id: index + 1,
    name,
    address,
    city: '上海',
    district,
    longitude,
    latitude,
    category_level1: categoryLevel1,
    category_level2: categoryLevel2,
    avg_price: avgPrice,
    score,
    opening_hours: openingHours,
    estimated_stay_minutes: stay,
    queue_minutes: queue,
    booking_available: booking,
    realtime_status: status,
    ai_tags: aiTags,
    scene_tags: sceneTags,
    negative_tags: negativeTags,
    coupon_available: avgPrice > 0 && (index + 1) % 3 !== 0,
    queue_available: categoryLevel1 === '餐饮' && (index + 1) % 2 === 0,
    transport_modes: avgPrice < 100 ? ['步行', '骑行'] : ['步行', '打车'],
    ugc_highlight: `近 30 天用户常提到：${aiTags.concat(sceneTags).slice(0, 3).join('、')}`
  }
})

function parseIntent(data) {
  const input = data.user_input || ''
  const locationText = `${data.location && data.location.name || ''}${data.location && data.location.address || ''}${data.location && data.location.district || ''}`
  const rainy = input.indexOf('雨') > -1
  const family = input.indexOf('孩子') > -1 || input.indexOf('带娃') > -1
  const budgetMatch = input.match(/(\d{2,4})\s*元?/)
  const anchors = ['静安寺', '张园', '新天地', '思南公馆', '武康路', '安福路', '徐家汇', '外滩', '陆家嘴', '人民广场', '豫园', '前滩', '虹口']
  const location = anchors.find((anchor) => locationText.indexOf(anchor) > -1 || input.indexOf(anchor) > -1) || (data.location && (data.location.landmark || data.location.district || data.location.city)) || '人民广场'
  const textCompanion = family ? '亲子' : input.indexOf('朋友') > -1 ? '朋友' : input.indexOf('一个人') > -1 || input.indexOf('独自') > -1 ? '独自' : '情侣'
  const controlBudget = Number(data.budget_per_person)
  const useControls = Boolean(data.use_control_overrides)
  return {
    date: 'today',
    start_time: data.start_time || (input.indexOf('上午') > -1 ? '10:00' : '15:00'),
    end_time: data.end_time || (input.indexOf('一天') > -1 ? '21:30' : '21:00'),
    location_anchor: location,
    companions: [useControls && data.companion ? data.companion : textCompanion],
    preferences: rainy ? ['室内', '不累', '少步行'] : ['拍照好看', '海派风情', '不累'],
    disliked_features: ['排队久', '太吵'],
    required_categories: rainy ? ['咖啡', '展览', '晚餐'] : input.indexOf('早市') > -1 ? ['早餐', '街区', '小吃'] : ['下午茶', '街区', '小酒馆'],
    budget_per_person: useControls && controlBudget ? controlBudget : budgetMatch ? Number(budgetMatch[1]) : controlBudget || 200,
    pace: input.indexOf('紧凑') > -1 ? 'intensive' : 'relaxed',
    transport_preference: 'walking_first',
    scenario: family ? '带娃放电' : rainy ? '雨天室内' : '情侣约会',
    start_location: data.location || null
  }
}

function minutesToTime(total) {
  const hour = Math.floor(total / 60)
  const minute = total % 60
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

function timeToMinutes(value) {
  const parts = (value || '15:00').split(':').map(Number)
  return parts[0] * 60 + parts[1]
}

function scorePoi(poi, intent, category) {
  let score = poi.score * 12 - poi.queue_minutes
  const tags = poi.ai_tags.concat(poi.scene_tags, poi.category_level1, poi.category_level2)
  intent.preferences.concat(intent.companions, [intent.scenario]).forEach((tag) => {
    if (tags.indexOf(tag) > -1) score += 18
  })
  if (category && tags.indexOf(category) > -1) score += 26
  if (intent.budget_per_person && poi.avg_price > intent.budget_per_person) score -= (poi.avg_price - intent.budget_per_person) * 0.2
  if (intent.disliked_features.some((tag) => poi.negative_tags.indexOf(tag) > -1)) score -= 24
  return score
}

function pickPois(intent) {
  const categories = intent.required_categories.length ? intent.required_categories : ['下午茶', '街区', '晚餐']
  const selected = []
  categories.forEach((category) => {
    const candidate = pois
      .filter((poi) => selected.every((item) => item.poi_id !== poi.poi_id))
      .sort((a, b) => scorePoi(b, intent, category) - scorePoi(a, intent, category))[0]
    if (candidate) selected.push(candidate)
  })
  if (selected.length < 4) {
    pois
      .filter((poi) => selected.every((item) => item.poi_id !== poi.poi_id))
      .sort((a, b) => scorePoi(b, intent) - scorePoi(a, intent))
      .slice(0, 4 - selected.length)
      .forEach((poi) => selected.push(poi))
  }
  return selected.slice(0, 5)
}

function buildTimeline(intent, poiList) {
  let cursor = timeToMinutes(intent.start_time)
  return poiList.map((poi, index) => {
    const start = cursor
    const end = start + poi.estimated_stay_minutes
    cursor = end + (index === poiList.length - 1 ? 0 : 12 + index * 3)
    return {
      order: index + 1,
      start_time: minutesToTime(start),
      end_time: minutesToTime(end),
      poi,
      category: poi.category_level2,
      reason: `匹配${intent.scenario}，${poi.ai_tags.slice(0, 3).join('、')}，人均和排队时间都在可接受范围内。`,
      travel_to_next: index === poiList.length - 1 ? null : {
        mode: index > 1 ? '打车' : '步行',
        duration_minutes: 12 + index * 3,
        distance_m: 620 + index * 260
      },
      service_entries: poi.avg_price > 0 ? ['团购券', '预约'] : ['导航'],
      risk_notes: poi.queue_minutes > 12 ? ['晚高峰可能排队'] : []
    }
  })
}

function buildMap(timeline, startLocation) {
  const points = timeline.map((item) => ({
    latitude: item.poi.latitude,
    longitude: item.poi.longitude
  }))
  const center = startLocation && startLocation.latitude && startLocation.longitude
    ? { latitude: startLocation.latitude, longitude: startLocation.longitude }
    : points[0]
  return {
    center,
    markers: timeline.map((item) => ({
      id: item.order,
      latitude: item.poi.latitude,
      longitude: item.poi.longitude,
      title: item.poi.name,
      width: 30,
      height: 30,
      callout: {
        content: `${item.order}. ${item.poi.name}`,
        display: 'ALWAYS',
        borderRadius: 8,
        padding: 6
      }
    })),
    polyline: [{
      points,
      color: '#1F1A13',
      width: 5,
      dottedLine: false
    }]
  }
}

function generateRoute(data) {
  const intent = data.intent || parseIntent({})
  const selected = pickPois(intent)
  const timeline = buildTimeline(intent, selected)
  return {
    route_id: `R${Date.now()}`,
    intent,
    summary: {
      title: `${intent.location_anchor}${intent.scenario}轻松路线`,
      total_duration_minutes: timeline.reduce((sum, item) => sum + item.poi.estimated_stay_minutes, 0),
      total_cost_estimated: timeline.reduce((sum, item) => sum + item.poi.avg_price, 0),
      total_walk_distance_m: 2300,
      theme: intent.preferences.slice(0, 2).join(' + '),
      alerts: ['已避开排队过久地点', '步行优先，必要时建议打车'],
      service_count: 3,
      coupon_saving_estimated: 46
    },
    map: buildMap(timeline, intent.start_location),
    timeline,
    dynamic_status: {
      current_location: intent.location_anchor,
      next_stop: timeline[0].poi.name,
      weather: intent.preferences.indexOf('室内') > -1 ? '小雨' : '多云',
      queue_warning_count: timeline.filter((item) => item.poi.queue_minutes > 15).length
    },
    preference_profile: {
      preferred_categories: ['下午茶', '展览', '小酒馆'],
      preferred_scene_tags: intent.preferences,
      budget_range: `人均 ${intent.budget_per_person} 元左右`
    },
    service_bundle: {
      coupon_count: 3,
      coupon_saving_estimated: 48,
      queue_count: 2,
      booking_count: 3,
      ride_segments: Math.max(0, timeline.length - 1),
      bundle_title: '一键打包本路线服务',
      entries: ['优惠券打包', '排队取号', '餐厅预订', '打车/骑行']
    },
    share_card: {
      title: `${intent.location_anchor}${intent.scenario}路线`,
      subtitle: `${timeline.length}站 · 上海同款路线`,
      style: '小红书风格路线长图',
      copy: `今天的上海路线：${timeline.map((item) => item.poi.name).slice(0, 4).join(' → ')}。`,
      qr_hint: '好友扫码即可体验同款路线',
      tags: ['上海', 'AI路线', '即刻路书'].concat(intent.preferences.slice(0, 3))
    }
  }
}

function replacePoi(route, targetOrder) {
  const next = JSON.parse(JSON.stringify(route))
  const targetIndex = Number(targetOrder) - 1
  next.timeline[targetIndex].poi = pois.find((poi) => poi.category_level2 === next.timeline[targetIndex].category && poi.poi_id !== next.timeline[targetIndex].poi.poi_id) || pois[15] || pois[0]
  next.timeline[targetIndex].category = next.timeline[targetIndex].poi.category_level2
  next.timeline[targetIndex].reason = '已替换为更少排队、距离更近的同类型地点。'
  next.map = buildMap(next.timeline, next.intent && next.intent.start_location)
  next.summary.total_cost_estimated = next.timeline.reduce((sum, item) => sum + item.poi.avg_price, 0)
  return next
}

function dynamicAdjust(route, trigger) {
  const next = JSON.parse(JSON.stringify(route))
  next.summary.alerts = [`已根据「${trigger}」调整路线`].concat(next.summary.alerts || [])
  if (trigger === '我累了' && next.timeline.length > 3) {
    next.timeline.splice(2, 1)
  }
  if (trigger === '下雨了') {
    const indoor = pois.find((poi) => poi.ai_tags.indexOf('室内') > -1 && poi.poi_id !== next.timeline[0].poi.poi_id)
    if (indoor) {
      next.timeline[0].poi = indoor
      next.timeline[0].category = indoor.category_level2
    }
  }
  next.dynamic_status.next_stop = next.timeline[0] ? next.timeline[0].poi.name : '暂无下一站'
  next.map = buildMap(next.timeline, next.intent && next.intent.start_location)
  return next
}

module.exports = {
  pois,
  parseIntent,
  generateRoute,
  replacePoi,
  dynamicAdjust
}
