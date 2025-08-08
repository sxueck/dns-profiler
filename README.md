# DNS Profiler

一个现代化的 DNS 性能测试 Web 应用，提供 DNS 解析延迟测试、EDNS 支持检测和 iOS 配置文件生成功能。

## 功能特性

- **DNS 解析延迟测试**: 测量不同 DNS 服务器的响应时间和性能
- **EDNS 解析测试**: 验证 DNS 服务器的 EDNS 支持和功能
- **iOS 配置文件生成**: 生成可直接安装到 iOS 设备的 DNS 配置文件

## 技术栈

### 前端
- React 18
- Vite
- TypeScript
- Tailwind CSS

### 后端
- Go 1.21+
- Gin Web Framework
- DNS 库支持

## 项目结构

```
dns-profiler/
├── frontend/          # React 前端应用
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── backend/           # Go 后端服务
│   ├── cmd/
│   ├── internal/
│   ├── pkg/
│   ├── go.mod
│   └── go.sum
├── docs/              # 项目文档
└── README.md
```

## 快速开始

### 后端启动
```bash
cd backend
go mod tidy
go run cmd/server/main.go
```

### 前端启动
```bash
cd frontend
npm install
npm run dev
```

## API 接口

- `POST /api/dns/test` - DNS 解析延迟测试
- `POST /api/dns/edns` - EDNS 功能测试
- `POST /api/config/ios` - 生成 iOS 配置文件

## 许可证

MIT License
