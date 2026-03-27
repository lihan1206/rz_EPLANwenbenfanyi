# EPLAN文本自动翻译软件

## 🛠 技术栈
- Frontend: React 18 + Vite + Ant Design
- Backend: Node.js + Express + Sequelize
- Database: MySQL 8.0

## 🚀 启动指南 (How to Run)
1. 确保 Docker Desktop 已启动。
2. 在根目录执行：`docker compose up --build`
3. 首次启动会拉取翻译服务镜像，请耐心等待容器初始化完成。

## 🔗 服务地址 (Services)
- Frontend: http://localhost:3217
- Backend Swagger: 当前版本未集成 Swagger，可通过 `http://localhost:3100/api/health` 检查服务状态
- Database: localhost:33306 (user: eplan / pass: eplan123)

## 🧪 测试账号
- Admin: admin / 123456
