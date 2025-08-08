#!/bin/bash

echo "启动 DNS Profiler 应用..."

check_dependencies() {
    echo "检查依赖..."

    if ! command -v go &> /dev/null; then
        echo "Go 未安装，请先安装 Go 1.21 或更高版本"
        exit 1
    fi

    if ! command -v node &> /dev/null; then
        echo "Node.js 未安装，请先安装 Node.js"
        exit 1
    fi

    if ! command -v npm &> /dev/null; then
        echo "npm 未安装，请先安装 npm"
        exit 1
    fi

    if ! command -v curl &> /dev/null; then
        echo "curl 未安装，请先安装 curl"
        exit 1
    fi

    echo "依赖检查完成"
}

install_backend_deps() {
    echo "安装后端依赖..."
    cd backend
    go mod tidy
    if [ $? -ne 0 ]; then
        echo "后端依赖安装失败"
        exit 1
    fi
    cd ..
    echo "后端依赖安装完成"
}

install_frontend_deps() {
    echo "安装前端依赖..."
    cd frontend
    npm install
    if [ $? -ne 0 ]; then
        echo "前端依赖安装失败"
        exit 1
    fi
    cd ..
    echo "前端依赖安装完成"
}

start_backend() {
    echo "启动后端服务..."
    cd backend
    go run cmd/server/main.go &
    BACKEND_PID=$!
    cd ..
    echo "后端服务已启动 (PID: $BACKEND_PID)"

    echo "等待后端服务启动..."
    sleep 5

    # 检查后端服务是否正常启动
    for i in {1..10}; do
        if curl -s http://localhost:8080/health > /dev/null 2>&1; then
            echo "后端服务启动成功"
            break
        fi
        if [ $i -eq 10 ]; then
            echo "警告: 后端服务可能未正常启动"
        fi
        sleep 1
    done
}

start_frontend() {
    echo "启动前端服务..."
    cd frontend
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    echo "前端服务已启动 (PID: $FRONTEND_PID)"
}

cleanup() {
    echo "正在关闭服务..."
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
        echo "后端服务已关闭"
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
        echo "前端服务已关闭"
    fi
    exit 0
}

trap cleanup SIGINT SIGTERM

main() {
    check_dependencies
    install_backend_deps
    install_frontend_deps
    start_backend
    start_frontend
    
    echo ""
    echo "DNS Profiler 已启动！"
    echo "前端地址: http://localhost:5173"
    echo "后端地址: http://localhost:8080"
    echo "API 文档: http://localhost:8080/health"
    echo ""
    echo "按 Ctrl+C 停止服务"
    
    wait
}

main
