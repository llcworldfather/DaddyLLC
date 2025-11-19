# 图片压缩工具 🖼️

一个功能完整的在线图片压缩工具，支持多种图片格式的压缩处理，提供直观的用户界面和高效的压缩算法。

## ✨ 功能特点

- 📁 **多格式支持**: 支持 JPG、PNG、WebP 等常见图片格式
- 🎯 **质量调节**: 可自定义压缩质量（10%-100%）
- 📊 **实时对比**: 显示压缩前后的文件大小、尺寸等详细对比
- 🔄 **批量处理**: 支持同时上传和处理多个图片文件
- 💾 **便捷下载**: 支持单个或批量下载压缩后的图片
- 📱 **响应式设计**: 完美适配桌面端和移动端
- 🚀 **高性能**: 使用 Sharp 库进行高效的服务器端图片处理

## 🛠️ 技术栈

### 前端
- **HTML5**: 页面结构和语义化标记
- **CSS3**: 现代样式设计，包含渐变、动画等效果
- **JavaScript (ES6+)**: 原生 JavaScript 实现交互逻辑
- **响应式设计**: 移动端友好的用户界面

### 后端
- **Node.js**: 服务器运行环境
- **Express.js**: Web 框架，处理 HTTP 请求
- **Sharp**: 高性能图片处理库
- **Multer**: 文件上传中间件
- **CORS**: 跨域资源共享支持

## 📋 系统要求

- Node.js >= 14.0.0
- npm >= 6.0.0
- 现代浏览器（支持 ES6+）

## 🚀 安装和运行

### 1. 克隆项目
```bash
git clone <项目地址>
cd image-compressor
```

### 2. 安装依赖
```bash
npm install
```

### 3. 启动服务
```bash
# 生产环境
npm start

# 开发环境（自动重启）
npm run dev
```

### 4. 访问应用
打开浏览器访问: http://localhost:3000

## 📁 项目结构

```
image-compressor/
├── public/                 # 前端静态文件
│   ├── index.html         # 主页面
│   ├── style.css          # 样式文件
│   └── script.js          # 前端交互逻辑
├── uploads/               # 文件上传目录
│   └── compressed/        # 压缩后的文件
├── server.js              # Node.js 服务器
├── package.json           # 项目配置和依赖
└── README.md             # 项目说明文档
```

## 🔧 API 接口

### POST /api/compress
压缩单个图片文件

**请求参数:**
- `image`: 图片文件（multipart/form-data）
- `quality`: 压缩质量（1-100）

**响应示例:**
```json
{
  "success": true,
  "message": "图片压缩成功",
  "originalName": "example.jpg",
  "filename": "compressed_example_1234567890.jpg",
  "size": 245760,
  "originalSize": 1024000,
  "compressionRatio": "76.0",
  "originalUrl": "/uploads/image-1234567890.jpg",
  "compressedUrl": "/uploads/compressed/compressed_example_1234567890.jpg",
  "originalDimensions": {
    "width": 1920,
    "height": 1080
  },
  "compressedDimensions": {
    "width": 1920,
    "height": 1080
  },
  "quality": 80
}
```

### GET /api/status/:filename
获取压缩文件状态信息

### DELETE /api/files/:filename
删除指定的压缩文件

## 💡 使用说明

### 基本使用流程
1. **上传图片**: 点击上传区域或直接拖拽图片文件
2. **设置质量**: 选择预设的压缩质量或使用滑块自定义
3. **等待处理**: 系统自动压缩并显示处理进度
4. **查看结果**: 对比压缩前后的文件大小和图像质量
5. **下载图片**: 单个下载或批量下载所有压缩图片

### 压缩质量说明
- **高质量 (80%)**: 适合需要保持较好图像质量的使用场景
- **中等质量 (60%)**: 平衡文件大小和图像质量
- **低质量 (40%)**: 最大化压缩，适合网络传输

### 支持的图片格式
- **输入格式**: JPG/JPEG、PNG、WebP、GIF、BMP、TIFF
- **输出格式**: 统一输出为 JPG 格式以获得最佳压缩效果

## 🔒 安全特性

- **文件类型验证**: 严格限制只允许图片文件上传
- **文件大小限制**: 单个文件最大 10MB
- **临时文件清理**: 自动清理 24 小时前的临时文件
- **路径安全**: 防止路径遍历攻击

## 🎨 自定义配置

### 修改端口号
在 `server.js` 中修改:
```javascript
const PORT = process.env.PORT || 3000; // 修改为你需要的端口
```

### 修改文件大小限制
在 `server.js` 中修改 multer 配置:
```javascript
limits: {
    fileSize: 10 * 1024 * 1024 // 修改为你需要的大小（字节）
}
```

### 修改清理时间间隔
在 `server.js` 中修改:
```javascript
const maxAge = 24 * 60 * 60 * 1000; // 修改清理间隔（毫秒）
```

## 🐛 故障排除

### 常见问题

1. **无法安装 Sharp 依赖**
   ```bash
   # 清除 npm 缓存并重新安装
   npm cache clean --force
   npm install
   ```

2. **端口被占用**
   ```bash
   # 查找占用端口的进程
   netstat -ano | findstr :3000

   # 或修改端口号
   PORT=8080 npm start
   ```

3. **图片压缩失败**
   - 检查图片文件是否损坏
   - 确认文件格式是否支持
   - 查看服务器日志获取详细错误信息

4. **上传速度慢**
   - 检查网络连接
   - 考虑减小图片文件大小
   - 确认服务器性能是否足够

## 📈 性能优化

- **并发处理**: 支持多文件并发上传和处理
- **内存管理**: 自动清理临时文件，防止内存泄漏
- **压缩算法**: 使用 Sharp 库的高效压缩算法
- **缓存策略**: 静态文件缓存优化

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request 来改进这个项目！

### 开发环境设置
1. Fork 项目到你的 GitHub 账户
2. 克隆到本地并进行开发
3. 确保所有测试通过
4. 提交 Pull Request

## 📄 许可证

本项目采用 MIT 许可证，详见 [LICENSE](LICENSE) 文件。

## 📞 联系方式

如有问题或建议，请通过以下方式联系:
- 提交 GitHub Issue
- 发送邮件至: [your-email@example.com]

---

**感谢使用图片压缩工具！** 🎉