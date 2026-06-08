# 骑行分析系统 (Cycling Analyzer)

一个面向骑行爱好者的全栈 Web 应用，支持 GPX 轨迹上传、高德地图可视化、坡度分析和轨迹动画回放。

## 功能特性

- **GPX 解析与上传**: 从码表/运动 APP 导出 .gpx 文件，自动解析经纬度、海拔、时间
- **高德地图轨迹渲染**: 坡度渐变轨迹线（平路绿→陡坡红），下坡蓝色
- **轨迹动画回放**: 地图上动画回放骑行轨迹，移动标记实时显示速度/海拔/距离/坡度，速度可调(1x~20x)
- **海拔剖面图**: ECharts 交互式面积图，查看全程海拔变化
- **速度曲线图**: 速度随距离变化曲线，颜色速度热力映射
- **骑行统计**: 总距离、累计爬升、均速/极速、运动时间

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | React 18 + TypeScript + Vite + Ant Design 5 |
| 后端 | Python FastAPI |
| 数据库 | MongoDB 7 |
| 地图 | 高德地图 JS API v2.0 |
| 图表 | ECharts 5 |

## 环境要求

- **Python** 3.11+
- **Node.js** 18+
- **MongoDB** 7+ (或 Docker Desktop)
- **高德地图 API Key**: Web端 (JS API) Key + 安全密钥

## 快速启动

### 1. 启动 MongoDB

使用 Docker:
```bash
docker compose up -d mongodb
```

或自行安装 MongoDB 7 并启动。

### 2. 配置后端

```bash
cd backend

# 创建虚拟环境
python -m venv venv
venv\Scripts\activate    # Windows
# source venv/bin/activate  # macOS/Linux

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
copy .env.example .env
# 编辑 .env 文件，填入你的配置:
#   MONGODB_URI=mongodb://localhost:27017

# 启动后端 (端口 8000)
uvicorn app.main:app --reload --port 8000
```

API 文档自动生成在: http://localhost:8000/docs

### 3. 配置前端

```bash
cd frontend

# 安装依赖
npm install

# 配置环境变量
copy .env.example .env
# 编辑 .env 文件，填入你的配置:
#   VITE_AMAP_WEB_KEY=你的Web端Key
#   VITE_AMAP_SECURITY_JS_CODE=你的安全密钥
#   VITE_API_BASE_URL=http://localhost:8000

# 启动前端 (端口 5173)
npm run dev
```

### 4. 使用

1. 打开浏览器访问 http://localhost:5173
2. 拖拽 .gpx 文件到上传区域
3. 点击查看骑行记录，查看坡度渐变轨迹和分析图表
4. 点击播放按钮启动轨迹动画回放，调整播放速度
5. 拖拽进度条跳转到任意位置

## 项目结构

```
骑行APP/
├── docker-compose.yml              # MongoDB 容器
├── backend/
│   ├── .env / .env.example
│   ├── requirements.txt
│   └── app/
│       ├── main.py                 # FastAPI 入口
│       ├── config.py               # 配置管理
│       ├── database.py             # MongoDB 连接
│       ├── models/ride.py          # Pydantic 数据模型
│       ├── services/
│       │   ├── gpx_parser.py       # GPX 文件解析
│       │   ├── coord_convert.py    # WGS84 ↔ GCJ-02 坐标转换
│       │   ├── analytics.py        # 距离/坡度/速度计算
│       └── routers/rides.py        # API 路由
├── frontend/
│   ├── .env / .env.example
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── main.tsx / App.tsx      # React 入口和路由
│       ├── config/amap.ts          # 高德地图初始化
│       ├── api/rides.ts            # API 封装
│       ├── types/ride.ts           # TypeScript 类型
│       ├── hooks/
│       │   ├── useAmap.ts          # 地图加载 hook
│       │   └── useRideDetail.ts    # 骑行数据 hook
│       ├── pages/
│       │   ├── HomePage.tsx        # 上传 + 列表页
│       │   └── RidePage.tsx        # 详情分析页
│       └── components/
│           ├── MapContainer.tsx     # 地图容器
│           ├── GradientPolyline.tsx # 坡度渐变轨迹线
│           ├── ElevationChart.tsx   # 海拔剖面图
│           ├── SpeedChart.tsx       # 速度曲线图
│           ├── RideUploader.tsx     # GPX 上传组件
│           ├── RideList.tsx         # 骑行列表
│           ├── RideSummaryCards.tsx # 统计卡片
│           └── RideReplay.tsx       # 轨迹动画回放
└── README.md
```

## 坐标系说明

- GPX 文件使用 WGS84 坐标系
- 高德地图使用 GCJ-02 坐标系
- 后端在上传时自动完成 WGS84 → GCJ-02 转换
- 前端直接使用 GCJ-02 坐标渲染，无需额外转换
