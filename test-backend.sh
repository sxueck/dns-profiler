#!/bin/bash

echo "测试后端服务..."

cd backend

echo "启动后端服务..."
go run cmd/server/main.go &
BACKEND_PID=$!

echo "等待服务启动..."
sleep 5

echo "测试健康检查..."
if curl -s http://localhost:8080/health > /dev/null 2>&1; then
    echo "✓ 健康检查通过"
else
    echo "✗ 健康检查失败"
fi

echo "测试DNS延迟接口..."
if curl -s -X POST http://localhost:8080/api/dns/test \
    -H "Content-Type: application/json" \
    -d '{"domain":"google.com","dns_servers":["8.8.8.8"],"record_type":"A","timeout":5,"iterations":1}' > /dev/null 2>&1; then
    echo "✓ DNS延迟接口正常"
else
    echo "✗ DNS延迟接口异常"
fi

echo "测试EDNS接口..."
if curl -s -X POST http://localhost:8080/api/dns/edns \
    -H "Content-Type: application/json" \
    -d '{"domain":"google.com","dns_servers":["8.8.8.8"],"buffer_size":4096,"timeout":5}' > /dev/null 2>&1; then
    echo "✓ EDNS接口正常"
else
    echo "✗ EDNS接口异常"
fi

echo "测试iOS配置接口..."
if curl -s -X POST http://localhost:8080/api/config/ios \
    -H "Content-Type: application/json" \
    -d '{"profile_name":"Test","dns_servers":["8.8.8.8"]}' > /dev/null 2>&1; then
    echo "✓ iOS配置接口正常"
else
    echo "✗ iOS配置接口异常"
fi

echo "关闭后端服务..."
kill $BACKEND_PID 2>/dev/null

echo "测试完成"
