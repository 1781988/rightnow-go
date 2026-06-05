# RightNow Go

> AI-powered local route planner WeChat Mini Program demo.

[中文](./README.zh-CN.md)

## Demo Video

- Demo video: `https://pan.baidu.com/s/16zR6Yx2GjeSzgDbChjavcA?pwd=amd7`

## Overview

RightNow Go is an AI-powered local route planner for WeChat Mini Program. Users describe a local travel need in natural language, and the system generates an executable route based on location, budget, opening hours, queue time, POI tags, user preferences, and recommendation reasons.

This repository uses **simulated Shanghai POI data** for demo and competition presentation. The dataset covers People's Square, the Bund, Lujiazui, Jing'an Temple, Zhangyuan, Xintiandi, Wukang Road, Anfu Road, Xujiahui, Yu Garden, and other Shanghai local scenarios.

After adding a Tencent Maps key, the backend can reverse-geocode real latitude and longitude into city, district, address, and nearby landmark information. After adding an LLM API key, the backend can use OpenAI, Gemini, or DeepSeek for real intent parsing.

## Features

- Natural-language travel demand parsing.
- Current location acquisition through `wx.getLocation()`.
- Tencent Maps reverse geocoding through `/api/location/reverse`.
- Shanghai demo fallback location when no map key is configured.
- Real LLM intent parsing with OpenAI, Gemini, or DeepSeek.
- Simulated Shanghai POI and UGC tag data.
- Route timeline, map markers/polyline, and POI recommendation reasons.
- POI replacement, route editing, and route regeneration.
- In-trip dynamic adjustment for weather, fatigue, budget, queue changes, and temporary needs.
- Saved routes, preference profile, and AI trip recap.
- Cute share poster that can be saved, previewed, or shared to WeChat friends/groups.

## Project Structure

```text
ai-local-route-planner/
├── README.md
├── README.zh-CN.md
├── backend/                 FastAPI backend
├── data/                    SQL schema
├── docker/                  Docker Compose
└── wechat-miniprogram/      WeChat Mini Program
```

## Run The Mini Program

1. Open WeChat DevTools.
2. Clone this repository and import the mini program directory:

```text
wechat-miniprogram
```

3. Use a test AppID or `touristappid`.
4. Compile the project.
5. If stale location data appears, run `Tools -> Clear Cache -> Clear All` in WeChat DevTools and compile again.

The mini program includes local mock data, so the core demo flow works even when the backend is not running.

## Run The Backend

Run the following commands from the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

On macOS or Linux, activate the virtual environment with:

```bash
source .venv/bin/activate
```

Health check:

```text
http://localhost:8000/health
```

Mini Program API base:

```text
http://localhost:8000/api
```

## Real Location Recognition

Location flow:

```text
wx.getLocation()
  -> latitude / longitude
  -> POST /api/location/reverse
  -> city / district / nearby landmark
  -> route intent start_location
```

Enable Tencent Maps reverse geocoding:

```powershell
$env:TENCENT_MAP_KEY="your-tencent-map-key"
```

Restart the backend after setting the key. With this key, the backend calls Tencent Maps Geocoder API and returns real city, district, address, and nearby landmark data.

Without `TENCENT_MAP_KEY`, the project uses a Shanghai demo fallback location for presentation. Production usage should configure Tencent Maps and official WeChat location permission descriptions.

## Real LLM Parsing

Without an API key, the backend uses deterministic local parsing so the demo remains runnable. To enable model-based intent parsing, configure one provider.

OpenAI:

```powershell
$env:LLM_PROVIDER="openai"
$env:OPENAI_API_KEY="sk-..."
$env:OPENAI_MODEL="gpt-4o-mini"
```

Gemini:

```powershell
$env:LLM_PROVIDER="gemini"
$env:GEMINI_API_KEY="..."
$env:GEMINI_MODEL="gemini-1.5-flash"
```

DeepSeek:

```powershell
$env:LLM_PROVIDER="deepseek"
$env:DEEPSEEK_API_KEY="..."
$env:DEEPSEEK_MODEL="deepseek-chat"
```

Optional compatible endpoints:

```powershell
$env:OPENAI_BASE_URL="https://api.openai.com/v1"
$env:DEEPSEEK_BASE_URL="https://api.deepseek.com/v1"
```

## Example Prompts

```text
I want a Shanghai citywalk with plane-tree streets, coffee, photogenic spots, and a small bar. Budget is about 200 RMB per person.
```

```text
It is raining today. I want an indoor date route with coffee, an exhibition, and dinner.
```

```text
I want a less touristy local route with snacks, a bookstore, and dinner.
```

```text
I want to take my kid out on Saturday afternoon. Keep it relaxed, preferably with indoor places and kid-friendly dining.
```

## Backend API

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

## Demo Data

The simulated Shanghai POI dataset includes:

- People's Square, Nanjing East Road, the Bund, Lujiazui.
- Jing'an Temple, Zhangyuan, Xintiandi, Sinan Mansions.
- Wukang Road, Anfu Road, Xujiahui, Yu Garden.
- Qiantan, Hongkou, Shanghai Natural History Museum, Power Station of Art.
- Shanghainese cuisine, coffee, bars, malls, family-friendly spots, parks, and night views.

Each POI includes location, category, average price, rating, opening hours, stay duration, queue minutes, booking status, AI tags, scene tags, and negative tags.

## Notes

- POI and UGC data are simulated for demo and algorithm validation.
- Coupon, queue, booking, and ride-hailing entries are product placeholders and are not connected to real transaction systems.
- A production WeChat Mini Program requires HTTPS domains, privacy policy, service category configuration, and official permission descriptions.
