# 即刻路书

> AI 本地路线规划微信小程序 Demo。

[English README](./README.md)

## 演示视频

- 演示视频：`https://pan.baidu.com/s/16zR6Yx2GjeSzgDbChjavcA?pwd=amd7`

## 项目简介

即刻路书是一个面向本地生活出行场景的 AI 路线规划微信小程序 Demo。用户只需要输入一句自然语言需求，系统会结合当前位置、预算、营业时间、排队情况、POI 标签、用户偏好和推荐理由，生成一条可执行的本地路线。

当前仓库使用 **上海 POI 模拟数据** 作为演示和比赛展示数据，覆盖人民广场、外滩、陆家嘴、静安寺、张园、新天地、武康路、安福路、徐家汇、豫园等上海本地场景。

后续写入腾讯地图 Key 后，可以通过真实经纬度识别用户所在城市、区划、地址和附近地标。写入大模型 API Key 后，可以调用 OpenAI、Gemini 或 DeepSeek 进行真实意图解析。

## 功能亮点

- 支持自然语言出行需求解析。
- 自动调用 `wx.getLocation()` 获取当前位置经纬度。
- 后端 `/api/location/reverse` 支持腾讯地图逆地理编码。
- 未配置地图 Key 时，使用上海 Demo 位置兜底，保证演示流程可运行。
- 支持 OpenAI、Gemini、DeepSeek 真实大模型意图解析。
- 支持上海本地 POI 与 UGC 标签模拟数据。
- 支持路线时间线、地图 markers/polyline、推荐理由。
- 支持换一家、路线编辑、重新规划。
- 支持行程中根据天气、疲劳、预算、排队变化和临时需求进行动态调整。
- 支持我的路线、偏好画像、AI 复盘。
- 支持 Q 版路线分享海报、保存图片、预览大图、分享好友/群聊。

## 项目结构

```text
ai-local-route-planner/
├── README.md
├── README.zh-CN.md
├── backend/                 FastAPI 后端
├── data/                    SQL 表结构
├── docker/                  Docker Compose
└── wechat-miniprogram/      微信小程序端
```

## 运行小程序

1. 打开微信开发者工具。
2. 导入项目目录：

```text
E:\self\meituan_hks\ai-local-route-planner\wechat-miniprogram
```

3. 使用测试 AppID 或 `touristappid`。
4. 点击编译。
5. 如果页面显示旧缓存，执行 `工具 -> 清缓存 -> 清除全部缓存` 后重新编译。

小程序内置本地 mock 数据，即使后端未启动，也可以演示核心流程。

## 运行后端

```powershell
cd E:\self\meituan_hks\ai-local-route-planner\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

健康检查：

```text
http://127.0.0.1:8000/health
```

小程序请求地址：

```text
http://localhost:8000/api
```

## 真实地理位置识别

定位链路如下：

```text
wx.getLocation()
  -> latitude / longitude
  -> POST /api/location/reverse
  -> city / district / nearby landmark
  -> 写入 route intent 的 start_location
```

启用腾讯地图逆地理编码：

```powershell
$env:TENCENT_MAP_KEY="你的腾讯地图Key"
```

然后重启后端。配置后，后端会调用腾讯地图 Geocoder API，将经纬度转换为真实城市、区划、地址和附近 POI 地标。

如果没有配置 `TENCENT_MAP_KEY`，项目会使用上海 Demo 位置兜底，便于比赛或答辩演示。生产环境应配置腾讯地图 Key，并完善微信小程序正式定位权限说明。

## 真实大模型解析

不配置 API Key 时，后端使用本地规则解析，保证演示流程不间断。需要真实模型能力时，配置下列任意一种。

OpenAI：

```powershell
$env:LLM_PROVIDER="openai"
$env:OPENAI_API_KEY="sk-..."
$env:OPENAI_MODEL="gpt-4o-mini"
```

Gemini：

```powershell
$env:LLM_PROVIDER="gemini"
$env:GEMINI_API_KEY="..."
$env:GEMINI_MODEL="gemini-1.5-flash"
```

DeepSeek：

```powershell
$env:LLM_PROVIDER="deepseek"
$env:DEEPSEEK_API_KEY="..."
$env:DEEPSEEK_MODEL="deepseek-chat"
```

可选兼容端点：

```powershell
$env:OPENAI_BASE_URL="https://api.openai.com/v1"
$env:DEEPSEEK_BASE_URL="https://api.deepseek.com/v1"
```

## 示例输入

```text
想在上海 citywalk，最好有梧桐街区、咖啡、拍照好看的地方和小酒馆，人均200左右。
```

```text
今天下雨，想找一个室内约会路线，有咖啡、展览和晚餐。
```

```text
想走一条少游客、本地人会去的路线，有小吃、书店和晚餐。
```

```text
周六下午想带孩子出去玩，不要太累，最好有室内场所，吃饭适合小朋友。
```

## 后端接口

- `POST /api/location/reverse`
- `POST /api/intent/parse`
- `GET /api/poi/list`
- `POST /api/poi/search`
- `POST /api/route/generate`
- `POST /api/route/replace_poi`
- `POST /api/route/reorder`
- `POST /api/route/add_poi`
- `POST /api/route/remove_poi`
- `POST /api/route/update_constraints`
- `POST /api/route/dynamic_adjust`
- `POST /api/feedback/submit`
- `POST /api/feedback/favorite`
- `GET /api/feedback/profile`

## 演示数据

当前数据为上海模拟 POI，包括：

- 人民广场、南京东路、外滩、陆家嘴。
- 静安寺、张园、新天地、思南公馆。
- 武康路、安福路、徐家汇、豫园。
- 前滩、虹口、上海自然博物馆、上海当代艺术博物馆。
- 本帮菜、咖啡、小酒馆、商场、亲子、公园、夜景等。

每个 POI 包含位置、分类、人均、评分、营业时间、停留时长、排队时间、预订状态、AI 标签、场景标签和负面标签。

## 说明

- POI 和 UGC 数据均为演示模拟数据。
- 优惠券、排队取号、餐厅预订、打车/骑行目前为产品能力入口，未接入真实交易系统。
- 生产版微信小程序需要配置 HTTPS 域名、隐私协议、服务类目和正式定位权限说明。
