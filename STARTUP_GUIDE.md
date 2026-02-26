# 🚀 Gemini 多模态对话系统 - 启动指南

## 快速启动

### 方式一：使用启动脚本（推荐）

在项目根目录下运行：

```bash
./start.sh
```

这个脚本会自动：
- ✅ 检查 Python 和 Node.js 是否安装
- ✅ 创建 Python 虚拟环境（如果不存在）
- ✅ 安装后端依赖（首次运行时）
- ✅ 安装前端依赖（首次运行时）
- ✅ 启动后端服务（http://localhost:8000）
- ✅ 启动前端服务（http://localhost:5173）

**启动后：**
- 前端界面：http://localhost:5173
- 后端 API：http://localhost:8000
- API 文档：http://localhost:8000/docs

**停止服务：**
按 `Ctrl+C` 即可停止所有服务

---

### 方式二：手动启动

#### 1. 启动后端

```bash
cd backend
source venv/bin/activate
PYTHONPATH="$(pwd)" python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

#### 2. 启动前端（新开一个终端）

```bash
cd frontend
npm run dev
```

---

## 停止服务

### 方式一：使用停止脚本

```bash
./stop.sh
```

### 方式二：手动停止

如果在启动脚本的终端，按 `Ctrl+C`

如果服务在后台运行：
```bash
# 停止后端
pkill -f "uvicorn app.main:app"

# 停止前端
pkill -f "vite"
```

---

## 首次运行

第一次运行项目时，需要确保：

### 1. 配置环境变量

在 `backend/.env` 文件中设置：

```bash
LLM_API_KEY=your_api_key_here
LLM_BASE_URL=http://llmapi.bilibili.co/v1
DATABASE_URL=sqlite+aiosqlite:///./chat.db
UPLOAD_DIR=./uploads
```

### 2. 系统要求

- Python 3.9+（推荐 3.13）
- Node.js 16+
- 10GB+ 可用磁盘空间（用于依赖包）

### 3. 依赖安装

启动脚本会自动安装依赖。如果手动安装：

**后端依赖：**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**前端依赖：**
```bash
cd frontend
npm install
```

---

## 常见问题

### Q: 端口被占用怎么办？

**查看端口占用：**
```bash
# 查看 8000 端口
lsof -i :8000

# 查看 5173 端口
lsof -i :5173
```

**终止占用端口的进程：**
```bash
kill -9 <PID>
```

### Q: 启动失败怎么办？

1. **检查依赖是否完整安装**
   ```bash
   cd backend && pip list
   cd ../frontend && npm list
   ```

2. **清除缓存重新安装**
   ```bash
   # 后端
   cd backend
   rm -rf venv
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt

   # 前端
   cd ../frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **检查 .env 配置**
   确保 `backend/.env` 文件存在且配置正确

### Q: 数据库错误怎么办？

如果遇到数据库相关错误，可以删除数据库重新创建：

```bash
cd backend
rm -f chat.db
# 重启服务，数据库会自动重建
```

---

## 开发模式 vs 生产模式

### 开发模式（当前）

- 使用 `uvicorn` 开发服务器（支持热重载）
- 使用 `vite dev` 开发服务器
- SQLite 数据库
- 本地文件存储

### 生产模式（未来）

建议配置：
- 使用 `gunicorn + uvicorn` workers
- 使用 PostgreSQL 数据库
- 使用云存储（S3/OSS）
- 配置 Nginx 反向代理
- 启用 HTTPS

---

## 项目结构

```
Gemini 3.0 Pro稳定环境/
├── start.sh              # 一键启动脚本
├── stop.sh               # 停止服务脚本
├── backend/              # 后端代码
│   ├── app/             # FastAPI 应用
│   ├── uploads/         # 文件上传目录
│   ├── requirements.txt # Python 依赖
│   └── .env            # 环境变量配置
├── frontend/            # 前端代码
│   ├── src/            # React 源码
│   └── package.json    # Node 依赖
└── README.md           # 项目说明
```

---

## 技术栈

- **后端**: FastAPI + SQLAlchemy + OpenAI SDK
- **前端**: React 18 + Vite + TailwindCSS
- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **模型**: Gemini 3.0 Pro/Flash, Gemini 2.5 Pro/Flash

---

## 支持的功能

✅ 多模态输入（文本、图片、视频）
✅ 流式响应（SSE）
✅ Think 过程展示
✅ Markdown 渲染
✅ 代码高亮
✅ 一键复制
✅ 对话历史
✅ 参数调节（Temperature、Top-P、Top-K）
✅ System Prompt 设置
✅ Think 开关
✅ 清除上下文

---

## 更多帮助

如有问题，请查看：
- API 文档：http://localhost:8000/docs
- 项目 README：README.md
- 计划文档：PROJECT_OVERVIEW.md
