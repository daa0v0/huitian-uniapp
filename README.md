# 慧田智测 UniApp

面向 Android / iOS 的番茄智慧种植现场监测 App，对接现有 FastAPI 后端。

## 功能

- 总览：系统健康、农场/地块切换、传感器汇总、设备列表、最近读数、WebSocket 实时事件
- 告警：告警列表、确认/解决、Tab 角标
- 控制：演示数据上报、水泵/补光灯命令
- 诊断：选图上传、演示诊断记录、后端地址配置

## 环境要求

- Node.js 18+
- HBuilderX（推荐用于 App 真机运行与云打包）或 `@dcloudio/uni-cli`
- 已启动的后端：`../huitian-backend/start.ps1`

## 安装依赖

```powershell
cd "项目目录\huitian-uniapp"
npm install
```

## 启动后端（先执行）

```powershell
cd "项目目录\huitian-backend"
Set-ExecutionPolicy -Scope Process Bypass
.\start.ps1
```

如需真机访问，后端需监听所有网卡：

```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## 开发运行

### 使用 HBuilderX（推荐 App 调试）

1. 用 HBuilderX 打开 `huitian-uniapp` 目录
2. 运行 → 运行到手机或模拟器 → 选择 Android / iOS
3. 在 App「诊断」页底部配置后端地址后下拉刷新

### 使用 CLI

```powershell
cd "项目目录\huitian-uniapp"
npm run dev:app-android
# 或
npm run dev:app-ios
```

## 后端地址配置

默认：`http://127.0.0.1:8000`

| 场景 | 建议地址 |
|------|----------|
| iOS 模拟器 | `http://127.0.0.1:8000` |
| Android 模拟器 | `http://10.0.2.2:8000` |
| 真机同 WiFi | `http://192.168.x.x:8000`（电脑局域网 IP） |
| 生产 | `https://你的后端域名` |

在 App「诊断」Tab 底部可保存地址到本地，无需重新打包。

## 打包发布

### HBuilderX 云打包

1. 发行 → 原生 App-云打包
2. 填写 Android / iOS 证书信息
3. 生产环境请使用 HTTPS 后端，并关闭 cleartext / ATS 例外

### CLI 本地构建

```powershell
npm run build:app-android
npm run build:app-ios
```

产物位于 `dist/build/app/`。

## 项目结构

```text
huitian-uniapp/
├── src/
│   ├── pages/           # TabBar 四页
│   ├── components/      # 共享 UI 组件
│   ├── stores/          # Pinia 业务状态
│   ├── services/        # API 与配置
│   ├── composables/     # WebSocket
│   └── utils/           # 类型、标签、格式化
├── static/tab/          # TabBar 图标
├── package.json
└── README.md
```

## 联调检查清单

1. 后端健康检查可访问：`http://127.0.0.1:8000/api/v1/health`
2. App 内后端地址与运行环境匹配
3. 真机与电脑在同一 WiFi
4. Windows 防火墙允许 8000 端口
5. 演示上报后告警 Tab 角标更新
6. 诊断图片上传返回演示结果

## 已知限制

- 无用户登录与权限（与 H5 MVP 一致）
- 诊断为演示结果，非真实 AI
- 开发环境已允许 HTTP cleartext（Android）与 ATS 例外（iOS），生产需 HTTPS
