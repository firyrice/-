# 部署指南 - 在其他电脑上运行本项目

本指南帮助其他开发者在自己的电脑上运行这个项目。

## 前置要求

确保你的系统已安装:

- **Python 3.8+** - [下载地址](https://www.python.org/downloads/)
- **Node.js 16+** - [下载地址](https://nodejs.org/)
- **Git** - [下载地址](https://git-scm.com/)

### 检查版本

```bash
python3 --version  # 应该显示 Python 3.8 或更高
node --version     # 应该显示 v16 或更高
npm --version      # 应该随 Node.js 一起安装
```

## 快速开始

### 1. 克隆项目

```bash
git clone <项目地址>
cd gemini-multimodal-chat
```

### 2. 配置环境变量

**重要**: 你需要自己的 API 密钥!

```bash
# 复制环境变量模板
cp backend/.env.example backend/.env

# 编辑 .env 文件,填入你的 API 密钥
# 在 Mac/Linux 上:
nano backend/.env
# 或在 Windows 上:
notepad backend\.env
```

在 `.env` 文件中修改:
```
LLM_API_KEY=你的真实API密钥
```

### 3. 一键启动

**Mac/Linux**:
```bash
chmod +x start.sh  # 首次运行需要添加执行权限
./start.sh
```

**Windows**:
```cmd
start.bat
```

首次运行会自动安装所有依赖,需要几分钟时间。

### 4. 访问应用

服务启动后,在浏览器中打开:
- **前端界面**: http://localhost:5173
- **后端 API**: http://localhost:8000
- **API 文档**: http://localhost:8000/docs

## 手动安装(可选)

如果自动脚本不工作,可以手动安装:

### 后端

```bash
cd backend

# 创建虚拟环境
python3 -m venv venv

# 激活虚拟环境
# Mac/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 启动后端
cd app
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 前端

打开新终端:

```bash
cd frontend

# 安装依赖
npm install

# 启动前端
npm run dev
```

## 获取 API 密钥

本项目使用 B站 llmapi 服务,你需要:

1. 访问 http://llmapi.bilibili.co/
2. 注册账号
3. 获取 API Key
4. 将 API Key 填入 `backend/.env` 文件

## 常见问题

### Python 版本问题

如果系统有多个 Python 版本,确保使用 Python 3.8+:

```bash
python3 --version
# 或指定版本
python3.10 -m venv venv
```

### 端口被占用

如果端口 8000 或 5173 被占用:

**查找占用进程**:
```bash
# Mac/Linux
lsof -i :8000
lsof -i :5173

# Windows
netstat -ano | findstr :8000
```

**修改端口**:
- 后端: 在启动命令中修改 `--port 8000` 为其他端口
- 前端: 修改 `frontend/vite.config.js` 中的 server.port

### 依赖安装失败

**Python 依赖**:
```bash
# 升级 pip
pip install --upgrade pip

# 清理缓存重新安装
pip cache purge
pip install -r requirements.txt
```

**Node.js 依赖**:
```bash
# 清理缓存
npm cache clean --force

# 删除 node_modules 重新安装
rm -rf node_modules
npm install
```

### 数据库问题

如果遇到数据库错误:

```bash
# 删除旧数据库重新初始化
rm backend/chat.db
# 重启后端,会自动创建新数据库
```

## 项目结构

```
gemini-multimodal-chat/
├── backend/                 # Python FastAPI 后端
│   ├── app/                 # 应用代码
│   ├── .env                 # 环境变量 (需要自己创建)
│   ├── .env.example         # 环境变量模板
│   └── requirements.txt     # Python 依赖
│
├── frontend/                # React 前端
│   ├── src/                 # 源代码
│   └── package.json         # Node.js 依赖
│
├── start.sh                 # Mac/Linux 启动脚本
├── start.bat                # Windows 启动脚本
└── README.md                # 项目文档
```

## 停止服务

### 使用脚本启动的情况

- 在启动终端按 `Ctrl + C`
- 或运行停止脚本:
  ```bash
  ./stop.sh  # Mac/Linux
  ```

### 手动启动的情况

在各自的终端中按 `Ctrl + C`

## 生产部署

如果要部署到生产环境,请参考 [README.md](README.md) 中的"生产部署"章节。

## 需要帮助?

- 查看详细文档: [README.md](README.md)
- 快速启动指南: [STARTUP_GUIDE.md](STARTUP_GUIDE.md)
- 提交 Issue 到项目仓库

## 安全提醒

⚠️ **重要**:
- 永远不要把 `.env` 文件提交到 Git
- 不要公开分享你的 API 密钥
- `.env` 文件已在 `.gitignore` 中被忽略
