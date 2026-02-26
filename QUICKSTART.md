# 快速开始指南

## 一键启动（推荐）

### Linux/Mac

1. 给启动脚本添加执行权限：
```bash
chmod +x start.sh
```

2. 运行启动脚本：
```bash
./start.sh
```

### Windows

双击运行 `start.bat` 文件

---

## 手动启动

如果自动脚本不工作，可以手动启动：

### 第一步：启动后端

```bash
# 1. 进入后端目录
cd backend

# 2. 创建虚拟环境（首次运行）
python -m venv venv

# 3. 激活虚拟环境
source venv/bin/activate  # Linux/Mac
# 或
venv\Scripts\activate  # Windows

# 4. 安装依赖（首次运行）
pip install -r requirements.txt

# 5. 启动后端服务
cd app
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

后端将运行在：http://localhost:8000

### 第二步：启动前端

打开新的终端窗口：

```bash
# 1. 进入前端目录
cd frontend

# 2. 安装依赖（首次运行）
npm install

# 3. 启动前端服务
npm run dev
```

前端将运行在：http://localhost:5173

## 访问应用

在浏览器中打开：http://localhost:5173

## 验证安装

### 1. 检查后端

访问：http://localhost:8000/docs

你应该能看到 FastAPI 自动生成的 API 文档。

### 2. 检查前端

访问：http://localhost:5173

你应该能看到应用的主界面。

## 测试功能

### 测试 1：创建对话

1. 点击 "New Chat" 按钮
2. 输入标题："测试对话"
3. 选择模型："gemini-3.0-pro"
4. 点击 "Create"

### 测试 2：发送文本消息

1. 在输入框输入："你好，请介绍一下自己"
2. 点击 "Send" 或按 Enter
3. 应该能看到流式响应

### 测试 3：上传并发送图片

1. 点击 "Choose Files" 选择一张图片
2. 点击 "Upload" 上传
3. 在输入框输入："请描述这张图片"
4. 点击 "Send"

### 测试 4：多文件上传

1. 点击 "Choose Files" 选择多个文件（图片或视频）
2. 点击 "Upload" 上传所有文件
3. 在输入框输入消息
4. 点击 "Send"

## 常见问题

### Q: 后端启动失败，提示 "ModuleNotFoundError"
A: 确保已经激活虚拟环境并安装了所有依赖：
```bash
source venv/bin/activate  # 或 venv\Scripts\activate
pip install -r requirements.txt
```

### Q: 前端启动失败，提示 "command not found: npm"
A: 需要先安装 Node.js：https://nodejs.org/

### Q: 无法连接到后端 API
A: 确保：
1. 后端服务正在运行（检查 http://localhost:8000/docs）
2. 没有其他程序占用 8000 端口

### Q: 文件上传失败
A: 检查：
1. 文件大小（图片最大 10MB，视频最大 100MB）
2. 文件格式是否支持
3. `backend/uploads` 目录是否有写权限

### Q: 流式响应不显示
A: 刷新页面重试，或检查浏览器控制台是否有错误

## 停止服务

- 后端：在终端按 `Ctrl+C`
- 前端：在终端按 `Ctrl+C`

## 下一步

查看完整文档：[README.md](README.md)

了解 API 详情：http://localhost:8000/docs（后端启动后访问）
