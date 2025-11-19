const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs-extra');
const cors = require('cors');
const mime = require('mime-types');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件配置
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 确保上传目录存在
const uploadsDir = path.join(__dirname, 'uploads');
const compressedDir = path.join(__dirname, 'uploads', 'compressed');
fs.ensureDirSync(uploadsDir);
fs.ensureDirSync(compressedDir);

// 配置multer用于文件上传
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    // 检查文件类型是否为图片
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('只允许上传图片文件！'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 限制文件大小为10MB
    }
});

// 获取图片信息
async function getImageInfo(filePath) {
    try {
        const metadata = await sharp(filePath).metadata();
        const stats = await fs.stat(filePath);
        return {
            width: metadata.width,
            height: metadata.height,
            size: stats.size,
            format: metadata.format
        };
    } catch (error) {
        throw new Error('无法获取图片信息');
    }
}

// 压缩图片
async function compressImage(inputPath, outputPath, options = {}) {
    try {
        const {
            quality = 80,
            outputFormat = 'auto',
            resize = false,
            width = null,
            height = null,
            resizeMode = 'contain',
            stripMetadata = true,
            progressive = true
        } = options;

        // 获取原始图片信息
        const originalInfo = await getImageInfo(inputPath);

        // 开始处理图片
        let image = sharp(inputPath);

        // 如果需要调整尺寸
        if (resize && (width || height)) {
            const resizeOptions = {};

            // 根据调整模式设置参数
            switch (resizeMode) {
                case 'contain':
                    resizeOptions.fit = 'inside';
                    break;
                case 'cover':
                    resizeOptions.fit = 'cover';
                    break;
                case 'stretch':
                    resizeOptions.fit = 'fill';
                    break;
                default:
                    resizeOptions.fit = 'inside';
            }

            // 设置尺寸，只设置提供的维度
            if (width && height) {
                resizeOptions.width = width;
                resizeOptions.height = height;
            } else if (width) {
                resizeOptions.width = width;
            } else if (height) {
                resizeOptions.height = height;
            }

            image = image.resize(resizeOptions);
            console.log('Applying resize options:', resizeOptions);
        }

        // 根据输出格式选择压缩策略
        let finalFormat = outputFormat === 'auto' ? originalInfo.format : outputFormat;
        let compressedImage;

        // 智能质量调整：如果是同格式压缩，避免设置比原始质量更高的参数
        let adjustedQuality = quality;

        switch (finalFormat.toLowerCase()) {
            case 'png':
                // PNG是无损压缩，但我们可以调整压缩级别
                adjustedQuality = Math.min(quality, 90); // PNG质量最高90
                compressedImage = image.png({
                    quality: adjustedQuality,
                    compressionLevel: 9,
                    progressive: progressive,
                    force: true
                });
                break;
            case 'webp':
                // WebP通常比JPEG更高效，但如果是JPEG转WebP且质量很高，可能不会更小
                adjustedQuality = quality;
                compressedImage = image.webp({
                    quality: adjustedQuality,
                    effort: 6,
                    force: true
                });
                break;
            case 'jpeg':
            case 'jpg':
                // 对于JPEG，智能调整质量避免文件变大
                if (originalInfo.format.toLowerCase() === 'jpeg' || originalInfo.format.toLowerCase() === 'jpg') {
                    // 如果原图已经是JPEG，降低质量以确保压缩
                    adjustedQuality = Math.min(quality, 85); // 最多85质量
                }
                compressedImage = image.jpeg({
                    quality: adjustedQuality,
                    progressive: progressive,
                    mozjpeg: true,
                    force: true
                });
                break;
            default:
                // 保持原格式
                compressedImage = image;
                break;
        }

        console.log(`压缩参数: 格式=${finalFormat}, 质量=${adjustedQuality}, 原格式=${originalInfo.format}`);

        // 移除元数据 (使用正确的方法)
        if (stripMetadata) {
            // Sharp的最新版本中，withMetadata(false)可以移除元数据
            compressedImage = compressedImage.withMetadata(false);
        }

        // 执行压缩
        await compressedImage.toFile(outputPath);

        // 获取压缩后的图片信息
        const compressedInfo = await getImageInfo(outputPath);

        return {
            originalDimensions: {
                width: originalInfo.width,
                height: originalInfo.height
            },
            compressedDimensions: {
                width: compressedInfo.width,
                height: compressedInfo.height
            },
            originalSize: originalInfo.size,
            compressedSize: compressedInfo.size,
            originalFormat: originalInfo.format,
            compressedFormat: compressedInfo.format || finalFormat
        };
    } catch (error) {
        console.error('Compression error:', error);
        throw new Error(`图片压缩失败: ${error.message}`);
    }
}

// 清理临时文件（定时任务）
function cleanupOldFiles() {
    const maxAge = 60 * 60 * 1000; // 1小时过期时间

    setInterval(async () => {
        try {
            const files = await fs.readdir(uploadsDir);
            const now = Date.now();
            let deletedCount = 0;

            for (const file of files) {
                const filePath = path.join(uploadsDir, file);
                const stats = await fs.stat(filePath);

                if (now - stats.mtimeMs > maxAge) {
                    await fs.remove(filePath);
                    console.log(`已删除过期文件: ${file} (${Math.round((now - stats.mtimeMs) / 1000 / 60)}分钟前创建)`);
                    deletedCount++;
                }
            }

            if (deletedCount > 0) {
                console.log(`✅ 清理完成，删除了 ${deletedCount} 个过期文件`);
            }
        } catch (error) {
            console.error('❌ 清理临时文件失败:', error);
        }
    }, 10 * 60 * 1000); // 每10分钟执行一次清理
}

// API路由

// 首页路由
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 图片压缩API
app.post('/api/compress', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: '没有上传图片文件' });
        }

        const inputFile = req.file.path;
        const originalName = req.file.originalname;
        const fileExtension = path.extname(originalName);
        const baseName = path.basename(originalName, fileExtension);

        // 构建压缩选项
        const compressionOptions = {


            quality: parseInt(req.body.quality) || 80,
            outputFormat: req.body.outputFormat || 'auto',
            resize: req.body.resize === 'true',
            width: req.body.width ? parseInt(req.body.width) : null,
            height: req.body.height ? parseInt(req.body.height) : null,
            resizeMode: req.body.resizeMode || 'contain',
            stripMetadata: req.body.stripMetadata !== 'false',
            progressive: req.body.progressive !== 'false'
        };

        console.log('Received compression options:', compressionOptions);

        // 确定输出文件扩展名
        let outputExtension = fileExtension;
        if (compressionOptions.outputFormat && compressionOptions.outputFormat !== 'auto') {
            switch (compressionOptions.outputFormat.toLowerCase()) {
                case 'jpeg':
                case 'jpg':
                    outputExtension = '.jpg';
                    break;
                case 'png':
                    outputExtension = '.png';
                    break;
                case 'webp':
                    outputExtension = '.webp';
                    break;
            }
        }

        // 生成压缩文件名 - 使用安全的文件名（避免中文和特殊字符）
        const safeBaseName = baseName.replace(/[^\w\-]/g, '_'); // 替换非字母数字字符为下划线
        const compressedFilename = `compressed_${safeBaseName}_${Date.now()}${outputExtension}`;
        const compressedPath = path.join(compressedDir, compressedFilename);

        // 压缩图片
        const compressionResult = await compressImage(inputFile, compressedPath, compressionOptions);

        // 计算压缩率
        let compressionRatio;
        let fileIncreased = false;
        const sizeDiff = compressionResult.originalSize - compressionResult.compressedSize;

        if (sizeDiff < 0) {
            // 文件变大了
            compressionRatio = "---";
            fileIncreased = true;
            console.log(`警告: 压缩后文件变大 (${compressionResult.originalSize} -> ${compressionResult.compressedSize} bytes)，可能原因：格式转换或质量设置过高`);
        } else {
            // 正常压缩
            compressionRatio = (sizeDiff / compressionResult.originalSize * 100).toFixed(1);
        }

        // 构建响应数据
        const responseData = {
            success: true,
            message: '图片压缩成功',
            originalName: originalName,
            filename: compressedFilename,
            size: compressionResult.compressedSize,
            originalSize: compressionResult.originalSize,
            compressionRatio: compressionRatio,
            fileIncreased: fileIncreased,
            originalUrl: `/uploads/${req.file.filename}`,
            compressedUrl: `/uploads/compressed/${compressedFilename}`,
            originalDimensions: compressionResult.originalDimensions,
            compressedDimensions: compressionResult.compressedDimensions,
            originalFormat: compressionResult.originalFormat,
            compressedFormat: compressionResult.compressedFormat,
            quality: compressionOptions.quality,
            settings: compressionOptions
        };

        console.log('Compression successful:', {
            originalSize: compressionResult.originalSize,
            compressedSize: compressionResult.compressedSize,
            compressionRatio
        });

        res.json(responseData);

    } catch (error) {
        console.error('压缩图片失败:', error);
        res.status(500).json({
            error: '压缩图片失败',
            message: error.message
        });
    }
});

// 获取图片状态API
app.get('/api/status/:filename', async (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(compressedDir, filename);

        const exists = await fs.pathExists(filePath);
        if (!exists) {
            return res.status(404).json({ error: '文件不存在' });
        }

        const stats = await fs.stat(filePath);
        const imageInfo = await getImageInfo(filePath);

        res.json({
            filename: filename,
            size: stats.size,
            dimensions: {
                width: imageInfo.width,
                height: imageInfo.height
            },
            format: imageInfo.format,
            createdAt: stats.birthtime,
            url: `/uploads/compressed/${filename}`
        });

    } catch (error) {
        console.error('获取文件状态失败:', error);
        res.status(500).json({ error: '获取文件状态失败' });
    }
});

// 删除文件API
app.delete('/api/files/:filename', async (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(compressedDir, filename);

        const exists = await fs.pathExists(filePath);
        if (!exists) {
            return res.status(404).json({ error: '文件不存在' });
        }

        await fs.remove(filePath);
        res.json({ message: '文件删除成功' });

    } catch (error) {
        console.error('删除文件失败:', error);
        res.status(500).json({ error: '删除文件失败' });
    }
});

// 提供静态文件访问
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 错误处理中间件
app.use((error, req, res, next) => {
    console.error('服务器错误:', error);

    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: '文件大小超过限制（10MB）' });
        }
        return res.status(400).json({ error: `文件上传错误: ${error.message}` });
    }

    res.status(500).json({ error: '服务器内部错误' });
});

// 404处理
app.use((req, res) => {
    res.status(404).json({ error: '接口不存在' });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`🖼️  图片压缩工具服务器已启动`);
    console.log(`📍 服务地址: http://localhost:${PORT}`);
    console.log(`📁 上传目录: ${uploadsDir}`);
    console.log(`🗜️  压缩目录: ${compressedDir}`);
    console.log(`⏰ 清理任务: 已启动（每10分钟清理一次临时文件，1小时过期）`);

    // 启动清理任务
    cleanupOldFiles();
});

// 优雅关闭
process.on('SIGINT', async () => {
    console.log('\n正在关闭服务器...');

    // 清理临时文件
    try {
        await fs.emptyDir(uploadsDir);
        await fs.emptyDir(compressedDir);
        console.log('临时文件清理完成');
    } catch (error) {
        console.error('清理临时文件失败:', error);
    }

    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n收到终止信号，正在关闭服务器...');
    process.exit(0);
});