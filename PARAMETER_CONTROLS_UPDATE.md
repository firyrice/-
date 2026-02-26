# 模型参数控制功能更新

## 更新内容

添加了对大模型常用参数的实时调整功能，支持 **Temperature**、**Top_P**、**Top_K** 三个参数的动态调整。

## 新增功能

### 1. 参数实时调整
- 在对话界面中可以实时调整模型参数
- 参数调整后立即生效，影响后续的对话回复
- 每个对话独立保存参数设置

### 2. 参数说明

#### Temperature (温度)
- **范围**: 0.0 - 2.0
- **默认值**: 1.0
- **作用**: 控制生成文本的随机性
  - 接近 0.0: 更加确定性和保守，输出更一致
  - 1.0: 平衡的随机性
  - 接近 2.0: 更加创造性和多样化

#### Top P (核采样)
- **范围**: 0.0 - 1.0
- **默认值**: 1.0
- **作用**: 控制生成时考虑的词汇范围
  - 接近 0.0: 只考虑最可能的词汇，输出更聚焦
  - 1.0: 考虑所有可能的词汇，输出更多样

#### Top K (Top-K 采样)
- **范围**: 1 - 100
- **默认值**: 40
- **作用**: 限制每步生成时考虑的候选词数量
  - 较小值 (如 1-10): 更保守，选择更安全
  - 中等值 (如 40): 平衡的选择
  - 较大值 (如 80-100): 更探索性，允许更多可能性

## 使用方法

### 1. 创建新对话
创建新对话时，系统会自动设置默认参数值：
- Temperature: 1.0
- Top P: 1.0
- Top K: 40

### 2. 调整参数
1. 打开任意对话
2. 点击标题栏下方的 **"Model Parameters"** 展开参数面板
3. 使用滑块调整参数值
4. 参数会实时更新并保存

### 3. 查看效果
- 参数调整后，发送新消息即可看到效果
- 历史消息不受影响，只影响新的对话内容

## 技术实现

### 后端更新

1. **数据库模型** (`backend/app/models/conversation.py`)
   - 添加 `temperature`、`top_p`、`top_k` 字段
   - 所有参数都有默认值

2. **API 端点** (`backend/app/api/conversations.py`)
   - 新增 `PATCH /api/conversations/{id}` 端点用于更新参数
   - 创建对话时支持设置初始参数

3. **LLM 服务** (`backend/app/services/llm_service.py`)
   - 调用 LLM API 时传递参数
   - 支持流式响应时的参数应用

### 前端更新

1. **参数面板组件** (`frontend/src/components/Chat/ParametersPanel.jsx`)
   - 可折叠的参数调整面板
   - 三个滑块控件分别对应三个参数
   - 实时更新到后端

2. **聊天窗口** (`frontend/src/components/Chat/ChatWindow.jsx`)
   - 集成参数面板
   - 参数更新后刷新状态

3. **API 调用** (`frontend/src/api/conversations.js`)
   - 新增 `updateParameters` 方法

## 数据库迁移

如果已有旧数据库，需要更新数据库结构。有两种方式：

### 方式 1: 删除旧数据库（简单，但会丢失数据）
```bash
cd backend
rm chat.db
# 重启后端服务，会自动创建新表
```

### 方式 2: 手动迁移（保留数据）
```bash
cd backend
sqlite3 chat.db

# 执行以下 SQL
ALTER TABLE conversations ADD COLUMN temperature REAL DEFAULT 1.0 NOT NULL;
ALTER TABLE conversations ADD COLUMN top_p REAL DEFAULT 1.0 NOT NULL;
ALTER TABLE conversations ADD COLUMN top_k INTEGER DEFAULT 40 NOT NULL;

.exit
```

## 使用建议

### 不同场景的参数设置

#### 代码生成和技术问答
- Temperature: 0.3 - 0.7
- Top P: 0.8 - 0.9
- Top K: 20 - 40
- 适合需要准确性和一致性的场景

#### 创意写作和头脑风暴
- Temperature: 1.2 - 1.8
- Top P: 0.95 - 1.0
- Top K: 60 - 100
- 适合需要创造性和多样性的场景

#### 日常对话
- Temperature: 0.8 - 1.2
- Top P: 0.9 - 1.0
- Top K: 40 - 60
- 平衡的设置，适合大多数场景

#### 数据分析和事实查询
- Temperature: 0.1 - 0.3
- Top P: 0.7 - 0.8
- Top K: 10 - 20
- 强调准确性和可靠性

## API 文档更新

### 创建对话 API
```http
POST /api/conversations
Content-Type: application/json

{
  "title": "My Conversation",
  "model_name": "gemini-3.0-pro",
  "temperature": 1.0,
  "top_p": 1.0,
  "top_k": 40
}
```

### 更新参数 API
```http
PATCH /api/conversations/{conversation_id}
Content-Type: application/json

{
  "temperature": 0.7,
  "top_p": 0.9,
  "top_k": 30
}
```

### 对话响应
```json
{
  "id": "uuid",
  "title": "My Conversation",
  "model_name": "gemini-3.0-pro",
  "temperature": 1.0,
  "top_p": 1.0,
  "top_k": 40,
  "created_at": "2024-01-01T00:00:00",
  "updated_at": "2024-01-01T00:00:00"
}
```

## 注意事项

1. **参数范围验证**: 前后端都有参数范围验证，超出范围的值会被拒绝

2. **默认值**: 所有新创建的对话都使用默认参数值

3. **历史兼容**: 参数调整只影响调整后的新消息，不会影响历史消息

4. **性能影响**: 参数调整是轻量级操作，不会影响系统性能

5. **持久化**: 参数设置会保存到数据库，刷新页面后仍然保留

## 测试步骤

1. **启动应用**
   ```bash
   ./start.sh  # Linux/Mac
   # 或
   start.bat   # Windows
   ```

2. **创建新对话**
   - 点击 "New Chat"
   - 输入标题和选择模型
   - 创建对话

3. **测试默认参数**
   - 发送一条消息："写一个简短的故事"
   - 观察回复风格

4. **调整参数**
   - 点击 "Model Parameters" 展开面板
   - 将 Temperature 调到 1.8
   - 将 Top P 调到 0.95
   - 将 Top K 调到 80

5. **测试调整后效果**
   - 发送相同的消息："写一个简短的故事"
   - 对比回复的创造性和多样性

6. **测试参数持久化**
   - 刷新页面
   - 检查参数是否保留

## 故障排除

### 参数面板不显示
- 确保已选择一个对话
- 检查浏览器控制台是否有错误

### 参数调整不生效
- 确认参数已成功保存（查看滑块下方的数值）
- 尝试刷新页面重新加载对话

### 旧对话参数显示为 undefined
- 需要进行数据库迁移
- 或者删除旧数据库重新开始

## 更新文件列表

### 后端文件
- `backend/app/models/conversation.py` - 添加参数字段
- `backend/app/schemas/conversation.py` - 添加参数验证
- `backend/app/schemas/__init__.py` - 导出新 schema
- `backend/app/api/conversations.py` - 添加更新端点
- `backend/app/services/llm_service.py` - 传递参数到 API
- `backend/app/api/messages.py` - 使用对话参数

### 前端文件
- `frontend/src/components/Chat/ParametersPanel.jsx` - 新建参数面板组件
- `frontend/src/components/Chat/ChatWindow.jsx` - 集成参数面板
- `frontend/src/api/conversations.js` - 添加更新方法
- `frontend/src/App.jsx` - 创建对话时设置默认参数

## 未来改进方向

1. **预设模板**: 添加常用参数组合的快速预设
2. **参数历史**: 记录参数调整历史，可回退
3. **批量应用**: 将参数设置应用到多个对话
4. **参数建议**: 根据对话内容智能推荐参数设置
5. **更多参数**: 支持更多模型参数（如 max_tokens、presence_penalty 等）

## 总结

此次更新为应用添加了灵活的模型参数控制功能，用户可以根据不同的使用场景实时调整参数，获得更符合需求的 AI 回复。所有参数调整都是实时生效且持久化保存的。
