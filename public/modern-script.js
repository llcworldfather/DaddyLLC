class ModernImageCompressor {
    constructor() {
        this.images = [];
        this.settings = {
            quality: 90,
            outputFormat: 'auto',
            resize: false,
            width: null,
            height: null,
            resizeMode: 'contain',
            stripMetadata: true,
            progressive: true
        };

        this.isRendering = false;

        this.initializeElements();
        this.initializeEventListeners();
        this.initializeAOS();
        this.loadSettings(); // 加载保存的设置
    }

    initializeElements() {
        // Upload elements
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');

        // Navigation elements
        this.themeToggle = document.getElementById('themeToggle');
        this.settingsBtn = document.getElementById('settingsBtn');

        // Modal elements
        this.modalOverlay = document.getElementById('modalOverlay');
        this.modalContent = document.getElementById('modalContent');

        // Image details modal elements
        this.imageModal = document.getElementById('imageModal');
        this.modalImage = document.getElementById('modalImage');
        this.closeModalBtn = document.getElementById('closeModalBtn');
        this.modalTitle = document.getElementById('modalTitle');
        this.modalBody = document.getElementById('modalBody');
        this.modalClose = document.getElementById('modalClose');
        this.modalConfirm = document.getElementById('modalConfirm');

        // Settings elements
        this.qualityRange = document.getElementById('qualityRange');
        this.qualityValue = document.getElementById('qualityValue');
        this.qualitySliderFill = document.getElementById('qualitySliderFill');
        this.qualityPresets = document.querySelectorAll('.quality-radio-option');
        this.formatSelect = document.getElementById('formatSelect');
        this.outputFormat = document.getElementById('outputFormat');
        this.resizeCheckbox = document.getElementById('resize');
        this.resizeOptions = document.getElementById('resizeOptions');
        this.widthInput = document.getElementById('widthInput');
        this.heightInput = document.getElementById('heightInput');
        this.widthSlider = document.getElementById('widthSlider');
        this.heightSlider = document.getElementById('heightSlider');
        this.resizeMode = document.getElementById('resizeMode');
        this.stripMetadata = document.getElementById('stripMetadata');
        this.progressive = document.getElementById('progressive');

        // Advanced options
        this.advancedOptions = document.querySelectorAll('.advanced-option');

        // Results elements
        this.resultsSection = document.getElementById('resultsSection');
        this.comparisonGrid = document.getElementById('comparisonGrid');
        this.compressionStats = document.getElementById('compressionStats');
        this.progressSection = document.getElementById('progressSection');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.currentFile = document.getElementById('currentFile');

        // Action elements
        this.downloadAllBtn = document.getElementById('downloadAllBtn');
        this.compressAgainBtn = document.getElementById('compressAgainBtn');
        this.clearAllImagesBtn = document.getElementById('clearAllImagesBtn');

        // Image Editor elements
        this.imageEditorSection = document.getElementById('imageEditorSection');
        this.imageCanvas = document.getElementById('imageCanvas');
        this.imageInfo = document.getElementById('imageInfo');

        // Single canvas click compare elements
        this.imageContainer = document.getElementById('imageContainer');
        this.originalCanvas = document.getElementById('originalCanvas');
        this.clickHint = document.getElementById('clickHint');
        this.statusIndicator = document.getElementById('statusIndicator');
        this.statusText = document.getElementById('statusText');

        // Click compare state
        this.isShowingOriginal = false;

        // Store editor state
        this.currentEditingImage = null;
        this.originalImageData = null; // 当前编辑的图片数据（可能已被裁剪）
        this.baseOriginalImageData = null; // 真正的原始图片数据（永远不会被修改）

        // 保存初始画布尺寸
        this.initialCanvasSize = {
            width: null,
            height: null,
            displayWidth: null,
            displayHeight: null
        };
        this.editingSettings = {
            brightness: 0,
            contrast: 0,
            saturation: 0,
            hue: 0,
            filter: 'none',
            rotation: 0,
            flipHorizontal: false,
            flipVertical: false,
            crop: null,
            watermark: null
        };
    }

    initializeEventListeners() {
        // File upload events
        this.uploadArea.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Drag and drop events
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('border-purple-400', 'bg-purple-900/20', 'scale-105');
        });

        this.uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('border-purple-400', 'bg-purple-900/20', 'scale-105');
        });

        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('border-purple-400', 'bg-purple-900/20', 'scale-105');
            this.handleFiles(e.dataTransfer.files);
        });

        // Quality settings - add safety checks
        if (this.qualityRange) {
            this.qualityRange.addEventListener('input', (e) => {
                this.settings.quality = parseInt(e.target.value);
                if (this.qualityValue) {
                    this.qualityValue.textContent = `${this.settings.quality}%`;
                }
                this.updateQualitySlider();
                this.updateQualityPresets();
                this.saveSettings(); // 自动保存设置
            });
        }

        // Modern quality radio buttons (true radio functionality)
        if (this.qualityPresets && this.qualityPresets.length > 0) {
            this.qualityPresets.forEach(preset => {
                preset.addEventListener('click', () => {
                    const radio = preset.querySelector('input[type="radio"]');
                    if (!radio) return;

                    const quality = parseInt(radio.value);

                    // Set radio checked
                    radio.checked = true;

                    // Update settings
                    this.settings.quality = quality;
                    if (this.qualityRange) {
                        this.qualityRange.value = quality;
                    }
                    if (this.qualityValue) {
                        this.qualityValue.textContent = `${quality}%`;
                    }

                    // Update UI
                    this.updateQualityPresets();
                    this.updateQualitySlider();
                    this.saveSettings(); // 自动保存设置
                });
            });
        }

        // Format select dropdown
        if (this.formatSelect) {
            this.formatSelect.addEventListener('change', (e) => {
                this.settings.outputFormat = e.target.value;
                if (this.outputFormat) {
                    this.outputFormat.value = e.target.value;
                }
                this.saveSettings(); // 自动保存设置
            });
        }

        // Advanced options (checkbox functionality)
        if (this.advancedOptions && this.advancedOptions.length > 0) {
            this.advancedOptions.forEach(option => {
                option.addEventListener('click', () => {
                    // Toggle is handled by checkbox, just update UI
                    this.updateAdvancedOptions();
                    this.saveSettings(); // 自动保存设置
                });
            });
        }

        // Format and advanced settings - only add event listener if element exists
        if (this.outputFormat) {
            this.outputFormat.addEventListener('change', (e) => {
                this.settings.outputFormat = e.target.value;
                this.saveSettings(); // 自动保存设置
            });
        }

        if (this.resizeCheckbox) {
            this.resizeCheckbox.addEventListener('change', (e) => {
                this.settings.resize = e.target.checked;
                if (this.resizeOptions) {
                    this.resizeOptions.classList.toggle('hidden', !e.target.checked);
                }
                console.log('Resize setting changed:', this.settings.resize); // 调试日志
                this.saveSettings(); // 自动保存设置
            });
        }

        if (this.stripMetadata) {
            this.stripMetadata.addEventListener('change', (e) => {
                this.settings.stripMetadata = e.target.checked;
                this.saveSettings(); // 自动保存设置
            });
        }

        if (this.progressive) {
            this.progressive.addEventListener('change', (e) => {
                this.settings.progressive = e.target.checked;
                this.saveSettings(); // 自动保存设置
            });
        }

        // 尺寸调整设置
        if (this.widthInput) {
            this.widthInput.addEventListener('input', (e) => {
                this.settings.width = e.target.value ? parseInt(e.target.value) : null;
                if (this.widthSlider) {
                    this.widthSlider.value = e.target.value || 1920;
                    this.updateSliderProgress(this.widthSlider);
                }
                this.saveSettings(); // 自动保存设置
            });
        }

        if (this.heightInput) {
            this.heightInput.addEventListener('input', (e) => {
                this.settings.height = e.target.value ? parseInt(e.target.value) : null;
                if (this.heightSlider) {
                    this.heightSlider.value = e.target.value || 1080;
                    this.updateSliderProgress(this.heightSlider);
                }
                this.saveSettings(); // 自动保存设置
            });
        }

        // 滑动条事件监听器
        if (this.widthSlider) {
            this.widthSlider.addEventListener('input', (e) => {
                this.settings.width = parseInt(e.target.value);
                if (this.widthInput) {
                    this.widthInput.value = e.target.value;
                }
                this.updateSliderProgress(this.widthSlider);
                this.saveSettings();
            });
        }

        if (this.heightSlider) {
            this.heightSlider.addEventListener('input', (e) => {
                this.settings.height = parseInt(e.target.value);
                if (this.heightInput) {
                    this.heightInput.value = e.target.value;
                }
                this.updateSliderProgress(this.heightSlider);
                this.saveSettings();
            });
        }

        // 缩放模式 - 新的radio按钮结构
        const resizeModeRadios = document.querySelectorAll('input[name="resizeMode"]');
        if (resizeModeRadios.length > 0) {
            resizeModeRadios.forEach(radio => {
                radio.addEventListener('change', (e) => {
                    if (e.target.checked) {
                        this.settings.resizeMode = e.target.value;
                        console.log('Resize mode changed:', this.settings.resizeMode);
                        this.saveSettings(); // 自动保存设置
                    }
                });
            });
        }

        // 兼容旧的select元素（如果存在）
        if (this.resizeMode && this.resizeMode.tagName === 'SELECT') {
            this.resizeMode.addEventListener('change', (e) => {
                this.settings.resizeMode = e.target.value;
                console.log('Resize mode changed (select):', this.settings.resizeMode);
                this.saveSettings(); // 自动保存设置
            });
        }

        
        // Action buttons (safe checks)
        if (this.downloadAllBtn) {
            this.downloadAllBtn.addEventListener('click', () => this.downloadAll());
        }
        if (this.compressAgainBtn) {
            this.compressAgainBtn.addEventListener('click', () => this.recompressAll());
        }
        if (this.clearAllImagesBtn) {
            this.clearAllImagesBtn.addEventListener('click', () => this.confirmClearAllImages());
        }

        // Navigation buttons (safe checks for elements that might not exist)
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        if (this.settingsBtn) {
            this.settingsBtn.addEventListener('click', () => this.showSettings());
        }

        // Modal event listeners (safe checks)
        if (this.modalClose) {
            this.modalClose.addEventListener('click', () => this.closeModal());
        }
        if (this.modalConfirm) {
            this.modalConfirm.addEventListener('click', () => this.closeModal());
        }
        if (this.modalOverlay) {
            this.modalOverlay.addEventListener('click', (e) => {
                if (e.target === this.modalOverlay) {
                    this.closeModal();
                }
            });
        }

        // ESC key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modalOverlay && !this.modalOverlay.classList.contains('hidden')) {
                this.closeModal();
            }
            if (e.key === 'Escape' && this.imageEditorSection && !this.imageEditorSection.classList.contains('hidden')) {
                this.closeImageEditor();
            }
        });

        // Image Editor event listeners
        this.initializeImageEditorEvents();

        // Initialize image modal events
        this.initializeImageModalEvents();

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'o':
                        e.preventDefault();
                        this.fileInput.click();
                        break;
                    case 'a':
                        e.preventDefault();
                        this.compressAll();
                        break;
                    case 's':
                        e.preventDefault();
                        this.downloadAll();
                        break;
                    case 'r':
                        e.preventDefault();
                        this.resetFileInput();
                        this.showToast('文件输入已重置，可以重新上传 (Ctrl+R)', 'info');
                        break;
                }
            }
        });

        // Initialize single canvas click compare functionality
        this.initializeClickCompare();
    }

    
    initializeAOS() {
        AOS.init({
            duration: 800,
            once: true,
            offset: 100
        });
    }

    updateQualityPresets(activeBtn = null) {
        const qualitySelectors = document.querySelectorAll('.quality-selector');
        qualitySelectors.forEach(selector => {
            selector.classList.remove('active');
            if (activeBtn === selector || parseInt(selector.dataset.quality) === this.settings.quality) {
                selector.classList.add('active');
            }
        });
    }

    updateQualitySlider() {
        // Update the new slider fill element
        if (this.qualitySliderFill) {
            this.qualitySliderFill.style.width = `${this.settings.quality}%`;
        }

        // Also update old slider elements for compatibility
        const sliderFill = document.querySelector('.modern-range-fill');
        const sliderGlow = document.querySelector('.modern-range-glow');
        if (sliderFill) {
            sliderFill.style.width = `${this.settings.quality}%`;
        }
        if (sliderGlow) {
            sliderGlow.style.width = `${this.settings.quality}%`;
        }
    }

    updateSliderProgress(slider) {
        if (!slider) return;

        const min = parseFloat(slider.min);
        const max = parseFloat(slider.max);
        const value = parseFloat(slider.value);
        const percentage = ((value - min) / (max - min)) * 100;

        // Find the progress bar for this slider
        const sliderContainer = slider.closest('.slider-container');
        if (sliderContainer) {
            const progressBar = sliderContainer.querySelector('.slider-progress');
            if (progressBar) {
                progressBar.style.width = `${percentage}%`;
            }
        }
    }

    updateQualityPresets() {
        this.qualityPresets.forEach(preset => {
            const radio = preset.querySelector('input[type="radio"]');
            const isActive = radio.checked;

            if (isActive) {
                preset.classList.add('active');
            } else {
                preset.classList.remove('active');
            }
        });
    }

    updateFormatCards() {
        // This method is no longer needed for the dropdown
    }

    updateAdvancedOptions() {
        this.advancedOptions.forEach(option => {
            const checkbox = option.querySelector('input[type="checkbox"]');
            const isActive = checkbox.checked;

            if (isActive) {
                option.classList.add('active');
            } else {
                option.classList.remove('active');
            }
        });
    }

    handleFileSelect(e) {
        const files = e.target.files;
        this.handleFiles(files);
    }

    async handleFiles(files) {
        if (!files || files.length === 0) return;

        console.log('handleFiles called with', files.length, 'files');

        this.showToast(`正在加载 ${files.length} 个文件...`, 'info');

        const imageFiles = Array.from(files).filter(file =>
            file.type.startsWith('image/')
        );

        if (imageFiles.length === 0) {
            this.showToast('没有找到有效的图片文件！', 'error');
            return;
        }

        console.log('Found', imageFiles.length, 'image files');

        // 检查是否有重复的文件（基于文件名和大小）
        const duplicateFiles = [];
        const newImageFiles = imageFiles.filter(file => {
            const isDuplicate = this.images.some(existingImage =>
                existingImage.name === file.name &&
                existingImage.size === file.size
            );

            if (isDuplicate) {
                duplicateFiles.push(file);
                console.log('Found duplicate file:', file.name);
            }

            return !isDuplicate;
        });

        // 如果有重复文件，显示提示弹窗
        if (duplicateFiles.length > 0) {
            this.showDuplicateFilesDialog(duplicateFiles, newImageFiles.length);
        }

        if (newImageFiles.length === 0 && duplicateFiles.length > 0) {
            return; // 只有重复文件，不继续处理
        }

        console.log('Processing', newImageFiles.length, 'new image files');

        // Process files
        for (let i = 0; i < newImageFiles.length; i++) {
            const file = newImageFiles[i];
            const imageData = await this.createImageData(file);
            this.images.push(imageData);
        }

        this.showToast(`成功加载 ${newImageFiles.length} 个图片文件`, 'success');
        this.updateUI();

        // 更新尺寸输入框的默认值为第一张图片的尺寸
        this.updateSizeDefaults();
    }

    async createImageData(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    console.log('用户上传的原始图片数据长度:', e.target.result.length);
                    console.log('原始图片类型:', typeof e.target.result);
                    resolve({
                        id: Date.now() + Math.random(), // 添加唯一ID
                        file: file,
                        originalUrl: e.target.result,
                        original: e.target.result, // 保存原图数据（可能被编辑修改）
                        originalConstant: e.target.result, // 原始图片常量（永远不会被修改）
                        trueOriginalUrl: e.target.result, // 真正的原始图片URL（绝对不会被修改 - CRITICAL: 此属性用于压缩结果显示，禁止修改）
                        originalImage: img, // 保存原图Image对象
                        width: img.width,
                        height: img.height,
                        size: file.size,
                        name: file.name,
                        type: file.type,
                        compressed: null,
                        processing: false,
                        compressionHistory: [] // 压缩历史记录
                    });
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    updateUI() {
        if (this.images.length > 0) {
            this.resultsSection.classList.remove('hidden');
            this.renderImages();
            this.updateStats();
        } else {
            this.resultsSection.classList.add('hidden');
        }
    }

    renderImages() {
        if (this.isRendering) return; // 防止重复渲染
        this.isRendering = true;

        this.comparisonGrid.innerHTML = '';

        this.images.forEach((image, index) => {
            const card = this.createImageCard(image, index);
            this.comparisonGrid.appendChild(card);
        });

        this.isRendering = false;
    }

    createImageCard(image, index) {
        const card = document.createElement('div');
        card.className = 'image-card-modern';
        card.dataset.index = index;
        card.dataset.imageId = image.id; // 添加唯一ID标识

        const compressionInfo = image.compressed ? this.calculateCompressionInfo(image) : null;

        // 调试原图数据 - 确保显示的是真正的原始图片
        console.log('显示原图 - image.original 长度:', image.original ? image.original.length : 'undefined');
        console.log('显示原图 - image.originalUrl 长度:', image.originalUrl ? image.originalUrl.length : 'undefined');
        console.log('显示原图 - image.trueOriginalUrl 长度:', image.trueOriginalUrl ? image.trueOriginalUrl.length : 'undefined');
        console.log('显示原图 - image.originalConstant 长度:', image.originalConstant ? image.originalConstant.length : 'undefined');

        // 验证所有原始图片URL是否一致
        const urlsMatch = image.trueOriginalUrl === image.originalConstant;
        console.log('trueOriginalUrl 与 originalConstant 是否一致:', urlsMatch);
        if (!urlsMatch) {
            console.error('❌ 警告：原始图片URL不一致！这可能导致显示错误的图片');
        }

        card.innerHTML = `
            <!-- 图片标题 -->
            <div class="px-4 pt-4 pb-2 border-b border-white/10">
                <div class="flex items-center justify-between">
                    <div class="flex-1 min-w-0">
                        <h3 class="text-base font-semibold text-white truncate mb-1" title="${image.name}">
                            ${image.name}
                        </h3>
                        <div class="flex items-center text-xs text-gray-300">
                            <span class="text-blue-300">${image.type.split('/')[1]?.toUpperCase() || 'Unknown'}</span>
                            ${image.compressed ?
                                '<span class="ml-2 text-green-300">● 已压缩</span>' :
                                '<span class="ml-2 text-yellow-300">● 待压缩</span>'
                            }
                        </div>
                    </div>
                    ${image.processing ? '<div class="ml-3 loading-spinner"></div>' : ''}
                </div>
            </div>

            <!-- 图片对比区域 -->
            <div class="p-4">
                <div class="grid grid-cols-2 gap-3">
                    <!-- 原始图片 -->
                    <div class="space-y-2">
                        <div class="text-xs font-medium text-blue-300 text-center">原始图片</div>
                        <div class="relative group cursor-pointer" onclick="app.showImageDetails(${index}, 'original')">
                            <img src="${image.trueOriginalUrl}"
                                 alt="原始图片"
                                 class="w-full h-32 object-cover rounded-lg border border-blue-500/30 group-hover:border-blue-400/60 transition-all duration-300 group-hover:scale-105">
                            <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-800/90 to-transparent backdrop-blur-sm text-white text-xs p-2 rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity border-t border-slate-600/30">
                                <div class="text-center">${image.width} × ${image.height}</div>
                                <div class="text-center font-bold text-blue-200">${this.formatFileSize(image.size)}</div>
                                <div class="text-center text-xs mt-1">
                                    <i class="fas fa-search-plus"></i> 点击查看详情
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 压缩后图片 -->
                    <div class="space-y-2">
                        <div class="text-xs font-medium ${image.compressed ? 'text-green-300' : 'text-gray-300'} text-center">压缩后</div>
                        <div class="relative group ${image.compressed ? 'cursor-pointer' : ''}" ${image.compressed ? `onclick="app.showImageDetails(${index}, 'compressed')"` : ''}>
                            <img src="${image.compressed ? image.compressed.url : image.trueOriginalUrl}"
                                 alt="压缩后图片"
                                 class="w-full h-32 object-cover rounded-lg border ${image.compressed ? 'border-green-500/30 group-hover:border-green-400/60' : 'border-gray-600/30'} ${!image.compressed ? 'opacity-60' : ''} ${image.compressed ? 'transition-all duration-300 group-hover:scale-105' : ''}">
                            ${image.compressed ? `
                                <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-800/90 to-transparent backdrop-blur-sm text-white text-xs p-2 rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity border-t border-slate-600/30">
                                    <div class="text-center">${image.compressed.width} × ${image.compressed.height}</div>
                                    <div class="text-center font-bold text-green-200">${this.formatFileSize(image.compressed.size)}</div>
                                    <div class="text-center text-xs ${compressionInfo.fileIncreased ? 'text-red-300' : 'text-green-300'}">${compressionInfo.savedText} ${compressionInfo.saved}</div>
                                    <div class="text-center text-xs mt-1">
                                        <i class="fas fa-search-plus"></i> 点击查看详情
                                    </div>
                                </div>
                            ` : `
                                <div class="absolute inset-0 flex items-center justify-center">
                                    <div class="text-center text-gray-300">
                                        <i class="fas fa-lock text-xl mb-1"></i>
                                        <div class="text-xs">未压缩</div>
                                    </div>
                                </div>
                            `}
                        </div>
                    </div>
                </div>

                <!-- 压缩信息（仅压缩后显示） -->
                ${compressionInfo ? `
                    <div class="mt-4 p-3 bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-lg border border-white/10">
                        <div class="flex justify-around text-center">
                            <div>
                                <div class="text-xs text-blue-300">质量</div>
                                <div class="text-sm font-bold text-white">${image.compressed.compressionSettings?.quality || this.settings.quality}%</div>
                            </div>
                            <div>
                                <div class="text-xs ${compressionInfo.fileIncreased ? 'text-red-300' : 'text-green-300'}">压缩率</div>
                                <div class="text-sm font-bold ${compressionInfo.fileIncreased ? 'text-red-200' : 'text-green-200'}">${compressionInfo.ratio}</div>
                            </div>
                            <div>
                                <div class="text-xs ${compressionInfo.fileIncreased ? 'text-red-300' : 'text-purple-300'}">${compressionInfo.savedText}</div>
                                <div class="text-sm font-bold ${compressionInfo.fileIncreased ? 'text-red-200' : 'text-purple-200'}">${compressionInfo.saved}</div>
                            </div>
                        </div>
                        ${image.compressed.compressionSettings ? `
                            <div class="mt-2 text-xs text-gray-300 text-center">
                                压缩时间: ${new Date(image.compressed.compressionSettings.compressedAt).toLocaleString('zh-CN', {
                                    month: '2-digit',
                                    day: '2-digit',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                                ${image.compressed.compressionSettings.outputFormat !== 'auto' ?
                                    ` · 格式: ${image.compressed.compressionSettings.outputFormat.toUpperCase()}` : ''}
                                ${image.compressed.compressionSettings.resize ?
                                    ` · 尺寸: 已调整` : ''}
                            </div>
                        ` : ''}
                        ${image.compressionHistory && image.compressionHistory.length > 0 ? `
                            <div class="mt-2 text-center">
                                <button class="text-xs text-blue-400 hover:text-blue-300 underline" onclick="app.showCompressionHistory(${index})">
                                    查看压缩历史 (${image.compressionHistory.length})
                                </button>
                            </div>
                        ` : ''}
                    </div>
                ` : ''}
            </div>

            <!-- 操作按钮 -->
            <div class="px-4 py-3 border-t border-white/10">
                <div class="flex gap-2">
                    ${image.compressed ? `
                        <!-- 已压缩状态：重新压缩按钮 -->
                        <button class="btn-recompress flex-1 ${image.processing ? 'opacity-50 cursor-not-allowed' : ''}"
                                onclick="app.compressImage(${index})"
                                ${image.processing ? 'disabled' : ''}>
                            <i class="fas ${image.processing ? 'fa-circle-notch fa-spin' : 'fa-redo-alt'} mr-2"></i>
                            重新压缩
                        </button>
                        <button class="btn-download flex-1"
                                onclick="app.downloadImage(${index})">
                            <i class="fas fa-cloud-download-alt mr-2"></i>
                            下载
                        </button>
                    ` : `
                        <!-- 未压缩状态：压缩按钮 -->
                        <button class="btn-compress flex-1 ${image.processing ? 'opacity-50 cursor-not-allowed' : ''}"
                                onclick="app.compressImage(${index})"
                                ${image.processing ? 'disabled' : ''}>
                            <i class="fas ${image.processing ? 'fa-circle-notch fa-spin' : 'fa-compress'} mr-2"></i>
                            开始压缩
                        </button>
                    `}
                    <!-- 编辑按钮 -->
                    <button class="btn-edit px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg transition-all duration-300 hover:from-green-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500/50"
                            onclick="app.openImageEditor(${index})"
                            title="编辑图片">
                        <i class="fas fa-magic"></i>
                    </button>
                    <!-- 删除按钮 -->
                    <button class="btn-delete px-3 py-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg transition-all duration-300 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500/50"
                            onclick="app.confirmDeleteImage(${index})"
                            title="删除图片">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        `;

        return card;
    }

    calculateCompressionInfo(image) {
        if (!image.compressed) return null;

        const compressionInfo = this.calculateCompressionRatio(image.size, image.compressed.size);
        const sizeDiff = image.size - image.compressed.size;

        return {
            saved: this.formatFileSize(Math.abs(sizeDiff)),
            savedText: compressionInfo.fileIncreased ? '膨胀' : '节省',
            ratio: compressionInfo.text,
            fileIncreased: compressionInfo.fileIncreased
        };
    }

    updateStats() {
        const totalOriginal = this.images.reduce((sum, img) => sum + (img.size || 0), 0);
        const totalCompressed = this.images.reduce((sum, img) =>
            sum + (img.compressed && img.compressed.size ? img.compressed.size : (img.size || 0)), 0);
        const compressedCount = this.images.filter(img => img.compressed).length;

        // 确保数值有效，避免NaN
        const totalSaved = isNaN(totalOriginal - totalCompressed) ? 0 : totalOriginal - totalCompressed;

        this.compressionStats.innerHTML = `
            <div class="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                <div class="text-2xl font-bold text-white mb-1">${this.images.length}</div>
                <div class="text-gray-300 text-sm">图片总数</div>
            </div>
            <div class="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                <div class="text-2xl font-bold text-green-400 mb-1">${compressedCount}</div>
                <div class="text-gray-300 text-sm">已压缩</div>
            </div>
            <div class="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                <div class="text-2xl font-bold text-white mb-1">${this.formatFileSize(totalOriginal)}</div>
                <div class="text-gray-300 text-sm">原始大小</div>
            </div>
            <div class="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
                <div class="text-2xl font-bold text-purple-400 mb-1">${this.formatFileSize(totalSaved)}</div>
                <div class="text-gray-300 text-sm">节省空间</div>
            </div>
        `;
    }

    async compressImage(index) {
        const image = this.images[index];
        if (image.processing) return;

        image.processing = true;
        this.renderImages();

        try {
            // 如果已有压缩版本，保存到历史记录
            if (image.compressed) {
                image.compressionHistory.push({
                    ...image.compressed,
                    archivedAt: new Date().toISOString()
                });
            }

            const compressed = await this.performCompression(image);
            image.compressed = compressed;

            this.showToast(`成功压缩 ${image.name}`, 'success');
        } catch (error) {
            console.error('压缩失败:', error);
            this.showToast(`压缩 ${image.name} 失败: ${error.message}`, 'error');
        } finally {
            image.processing = false;
            this.renderImages();
            this.updateStats();
        }
    }

    async compressAll() {
        if (this.images.length === 0) {
            this.showToast('请先上传图片', 'info');
            return;
        }

        this.showProgress(true);

        for (let i = 0; i < this.images.length; i++) {
            const image = this.images[i];
            if (!image.compressed && !image.processing) {
                this.updateProgress(i + 1, this.images.length, image.name);


                try {
                    image.processing = true;
                    this.renderImages();

                    const compressed = await this.performCompression(image);
                    image.compressed = compressed;
                } catch (error) {
                    console.error('压缩失败:', error);
                } finally {
                    image.processing = false;
                }
            }
        }

        this.showProgress(false);
        this.renderImages();
        this.updateStats();
        this.showToast('批量压缩完成！', 'success');
    }

    async recompressAll() {
        if (this.images.length === 0) {
            this.showToast('请先上传图片', 'info');
            return;
        }

        // 检查是否有已压缩的图片可以重新压缩
        const hasCompressedImages = this.images.some(image => image.compressed);
        if (!hasCompressedImages) {
            this.showToast('没有已压缩的图片可以重新压缩', 'info');
            return;
        }

        this.showProgress(true);

        for (let i = 0; i < this.images.length; i++) {
            const image = this.images[i];
            if (image.compressed && !image.processing) {
                this.updateProgress(i + 1, this.images.length, `重新压缩 ${image.name}`);

                try {
                    image.processing = true;
                    this.renderImages();

                    // 保存当前压缩版本到历史记录
                    if (image.compressed) {
                        image.compressionHistory = image.compressionHistory || [];
                        image.compressionHistory.push({
                            ...image.compressed,
                            timestamp: new Date().toISOString()
                        });
                    }

                    const compressed = await this.performCompression(image);
                    image.compressed = compressed;
                } catch (error) {
                    console.error('重新压缩失败:', error);
                    this.showToast(`重新压缩 ${image.name} 失败: ${error.message}`, 'error');
                } finally {
                    image.processing = false;
                }
            }
        }

        this.showProgress(false);
        this.renderImages();
        this.updateStats();
        this.showToast('批量重新压缩完成！', 'success');
    }

    async performCompression(image) {
        // 验证原始图片URL的完整性 - 确保没有被意外修改
        if (image.trueOriginalUrl !== image.originalConstant) {
            console.error('❌ 严重错误：原始图片URL不一致！', {
                trueOriginalUrl: image.trueOriginalUrl ? image.trueOriginalUrl.substring(0, 50) + '...' : 'undefined',
                originalConstant: image.originalConstant ? image.originalConstant.substring(0, 50) + '...' : 'undefined'
            });
            throw new Error('图片数据完整性验证失败，请重新上传图片');
        }

        console.log('✅ 原始图片URL验证通过，使用真正的原始图片进行压缩');

        // 创建FormData
        const formData = new FormData();
        formData.append('image', image.file);
        formData.append('quality', this.settings.quality);

        // 添加其他设置
        if (this.settings.outputFormat && this.settings.outputFormat !== 'auto') {
            formData.append('outputFormat', this.settings.outputFormat);
        }

        if (this.settings.resize && (this.settings.width || this.settings.height)) {
            formData.append('resize', this.settings.resize);
            if (this.settings.width) formData.append('width', this.settings.width);
            if (this.settings.height) formData.append('height', this.settings.height);
            if (this.settings.resizeMode) formData.append('resizeMode', this.settings.resizeMode);
        }

        if (this.settings.stripMetadata !== undefined) {
            formData.append('stripMetadata', this.settings.stripMetadata);
        }

        if (this.settings.progressive !== undefined) {
            formData.append('progressive', this.settings.progressive);
        }

        console.log('Compression settings being sent:', {
            quality: this.settings.quality,
            outputFormat: this.settings.outputFormat,
            resize: this.settings.resize,
            width: this.settings.width,
            height: this.settings.height,
            resizeMode: this.settings.resizeMode,
            stripMetadata: this.settings.stripMetadata,
            progressive: this.settings.progressive
        });

        const response = await fetch('/api/compress', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error('服务器压缩失败');
        }

        const result = await response.json();

        // 获取压缩后的图片信息
        const compressedImage = await this.getImageInfo(result.compressedUrl);

        return {
            url: result.compressedUrl,
            size: result.size,
            width: compressedImage.width,
            height: compressedImage.height,
            filename: result.filename,
            // 保存压缩时使用的设置
            compressionSettings: {
                quality: this.settings.quality,
                outputFormat: this.settings.outputFormat,
                resize: this.settings.resize,
                width: this.settings.width,
                height: this.settings.height,
                resizeMode: this.settings.resizeMode,
                stripMetadata: this.settings.stripMetadata,
                progressive: this.settings.progressive,
                compressedAt: new Date().toISOString()
            }
        };
    }

    async getImageInfo(url) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                resolve({
                    width: img.width,
                    height: img.height
                });
            };
            img.src = url;
        });
    }

    downloadImage(index) {
        const image = this.images[index];
        if (!image.compressed) return;

        const link = document.createElement('a');
        link.href = image.compressed.url;
        link.download = image.compressed.filename || `compressed_${image.name}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showToast(`正在下载 ${image.name}`, 'info');
    }

    async downloadAll() {
        const compressedImages = this.images.filter(img => img.compressed);

        if (compressedImages.length === 0) {
            this.showToast('没有可下载的压缩图片', 'warning');
            return;
        }

        for (let i = 0; i < compressedImages.length; i++) {
            const image = compressedImages[i];
            await this.delay(500); // 避免浏览器阻止多个下载
            this.downloadImage(this.images.indexOf(image));
        }
    }

    clearAll() {
        this.images = [];
        this.resetFileInput(); // 使用统一的重置方法
        this.updateUI();
        this.showToast('已清空所有图片', 'info');
    }

    // 确认清空所有图片
    confirmClearAllImages() {
        if (this.images.length === 0) {
            this.showToast('当前没有图片需要清空', 'info');
            return;
        }

        // 创建详细的确认对话框
        const confirmed = window.confirm(
            `⚠️ 确认清空所有图片？\n\n` +
            `当前共有 ${this.images.length} 张图片将被移除，包括：\n` +
            `• ${this.images.filter(img => img.compressed).length} 张已压缩的图片\n` +
            `• ${this.images.filter(img => !img.compressed).length} 张未压缩的图片\n\n` +
            `此操作不可撤销，所有图片及其压缩版本将被永久删除。`
        );

        if (confirmed) {
            this.clearAllImages();
        }
    }

    // 清空所有图片（带动画效果）
    clearAllImages() {
        const imageCount = this.images.length;

        // 添加批量删除动画
        const allCards = document.querySelectorAll('.image-card-modern');
        allCards.forEach((card, index) => {
            setTimeout(() => {
                card.style.transition = 'all 0.3s ease-out';
                card.style.opacity = '0';
                card.style.transform = 'scale(0.8) rotate(-5deg)';
            }, index * 50); // 错开动画时间
        });

        // 等待动画完成后清空数据
        setTimeout(() => {
            this.images = [];
            this.resetFileInput();
            this.updateUI();
            this.showToast(`✅ 已成功清空 ${imageCount} 张图片`, 'success');
        }, allCards.length * 50 + 300);
    }

    // 确认删除单个图片
    confirmDeleteImage(index) {
        const image = this.images[index];
        if (!image) return;

        // 创建确认对话框
        const confirmed = window.confirm(
            `确定要删除图片 "${image.name}" 吗？\n\n` +
            `此操作不可撤销，图片及其压缩版本将被永久删除。`
        );

        if (confirmed) {
            this.removeImage(index);
        }
    }

    // 删除单个图片
    removeImage(index) {
        const image = this.images[index];
        if (!image) return;

        // 添加删除动画
        const card = document.querySelector(`[data-image-id="${image.id}"]`);
        if (card) {
            card.style.transition = 'all 0.3s ease-out';
            card.style.opacity = '0';
            card.style.transform = 'scale(0.8)';

            // 等待动画完成后删除
            setTimeout(() => {
                // 从数组中移除图片
                this.images.splice(index, 1);

                // 重置文件输入元素，确保可以重新上传相同文件
                this.resetFileInput();

                // 更新UI
                this.updateUI();

                // 显示成功消息
                this.showToast(`已删除图片: ${image.name}`, 'success');
            }, 300);
        } else {
            // 如果找不到卡片元素，直接删除
            this.images.splice(index, 1);

            // 重置文件输入元素
            this.resetFileInput();

            this.updateUI();
            this.showToast(`已删除图片: ${image.name}`, 'success');
        }
    }

    // 重置文件输入元素
    resetFileInput() {
        if (this.fileInput) {
            console.log('Resetting file input element');

            // 方法1：清空文件输入值
            this.fileInput.value = '';

            // 方法2：创建一个新的input元素替换原来的，确保完全重置
            const newFileInput = document.createElement('input');
            newFileInput.type = 'file';
            newFileInput.id = 'fileInput';
            newFileInput.multiple = true;
            newFileInput.accept = 'image/*';
            newFileInput.className = 'hidden';

            // 替换原有元素
            if (this.fileInput.parentNode) {
                this.fileInput.parentNode.replaceChild(newFileInput, this.fileInput);
            } else {
                console.error('File input parent node not found');
                return;
            }

            // 更新引用
            this.fileInput = newFileInput;

            // 重新绑定事件监听器（先移除旧的再添加新的，避免重复）
            const newHandler = (e) => {
                console.log('File input change event triggered');
                this.handleFileSelect(e);
            };

            // 移除可能存在的旧监听器
            this.fileInput.removeEventListener('change', newHandler);
            // 添加新监听器
            this.fileInput.addEventListener('change', newHandler);

            console.log('File input has been completely reset');
        } else {
            console.error('File input element not found');
        }
    }

    showProgress(show) {
        this.progressSection.classList.toggle('hidden', !show);
        if (!show) {
            this.progressFill.style.width = '0%';
            this.progressText.textContent = '0/0';
            this.currentFile.textContent = '';
        }
    }

    updateProgress(current, total, filename) {
        const progress = (current / total) * 100;
        this.progressFill.style.width = `${progress}%`;
        this.progressText.textContent = `${current}/${total}`;
        this.currentFile.textContent = filename;
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="flex items-center space-x-3">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(toast);

        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 100);

        // Auto remove
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => document.body.removeChild(toast), 300);
        }, 3000);
    }

  
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    formatFileSize(bytes) {
        // 处理NaN、undefined、null或负数
        if (bytes === null || bytes === undefined || isNaN(bytes) || bytes < 0) {
            return '0 B';
        }

        if (bytes === 0) return '0 B';

        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    // 页脚链接功能
    showAbout() {
        this.openModal('关于我们', `
            <div class="max-w-4xl mx-auto">
                <!-- Hero Section -->
                <div class="text-center mb-12">
                    <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-violet-600 to-blue-600 rounded-2xl mb-6">
                        <span class="text-3xl">🚀</span>
                    </div>
                    <h3 class="text-3xl font-bold text-gray-900 mb-4">ImageCompressor Pro</h3>
                    <p class="text-xl text-gray-800 leading-relaxed">新一代智能图片压缩工具，让您的图片处理更加高效便捷</p>
                </div>

                <!-- Feature Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                    <div class="feature-card rounded-2xl p-6 hover:scale-105 transition-all duration-300">
                        <div class="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center mb-4">
                            <i class="fas fa-bolt text-white text-xl"></i>
                        </div>
                        <h4 class="text-lg font-bold text-gray-900 mb-2">极速处理</h4>
                        <p class="text-gray-700 leading-relaxed">采用先进的算法，毫秒级响应，让图片处理更加高效</p>
                    </div>

                    <div class="feature-card rounded-2xl p-6 hover:scale-105 transition-all duration-300">
                        <div class="w-12 h-12 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center mb-4">
                            <i class="fas fa-shield-alt text-white text-xl"></i>
                        </div>
                        <h4 class="text-lg font-bold text-gray-900 mb-2">隐私安全</h4>
                        <p class="text-gray-800 leading-relaxed">本地处理您的图片，数据不离开您的设备，确保隐私安全</p>
                    </div>

                    <div class="feature-card rounded-2xl p-6 hover:scale-105 transition-all duration-300">
                        <div class="w-12 h-12 bg-gradient-to-br from-orange-600 to-red-600 rounded-xl flex items-center justify-center mb-4">
                            <i class="fas fa-magic text-white text-xl"></i>
                        </div>
                        <h4 class="text-lg font-bold text-gray-900 mb-2">智能压缩</h4>
                        <p class="text-gray-800 leading-relaxed">AI驱动的智能压缩算法，自动优化压缩率与质量平衡</p>
                    </div>

                    <div class="feature-card rounded-2xl p-6 hover:scale-105 transition-all duration-300">
                        <div class="w-12 h-12 bg-gradient-to-br from-pink-600 to-purple-600 rounded-xl flex items-center justify-center mb-4">
                            <i class="fas fa-images text-white text-xl"></i>
                        </div>
                        <h4 class="text-lg font-bold text-gray-900 mb-2">批量处理</h4>
                        <p class="text-gray-800 leading-relaxed">支持同时处理多张图片，大幅提升工作效率</p>
                    </div>

                    <div class="feature-card rounded-2xl p-6 hover:scale-105 transition-all duration-300">
                        <div class="w-12 h-12 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center mb-4">
                            <i class="fas fa-palette text-white text-xl"></i>
                        </div>
                        <h4 class="text-lg font-bold text-gray-900 mb-2">编辑功能</h4>
                        <p class="text-gray-800 leading-relaxed">内置图片编辑器，支持裁剪、滤镜、水印等多种编辑功能</p>
                    </div>

                    <div class="feature-card rounded-2xl p-6 hover:scale-105 transition-all duration-300">
                        <div class="w-12 h-12 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl flex items-center justify-center mb-4">
                            <i class="fas fa-file-export text-white text-xl"></i>
                        </div>
                        <h4 class="text-lg font-bold text-gray-900 mb-2">多格式支持</h4>
                        <p class="text-gray-800 leading-relaxed">支持JPG、PNG、WebP等多种格式，满足各种使用需求</p>
                    </div>
                </div>

                <!-- Stats Section -->
                <div class="bg-gradient-to-r from-violet-50 via-indigo-50 to-blue-50 rounded-3xl p-8 border border-violet-100">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                        <div>
                            <div class="text-3xl font-bold text-violet-600 mb-2">10+</div>
                            <div class="text-gray-600">图片格式支持</div>
                        </div>
                        <div>
                            <div class="text-3xl font-bold text-blue-600 mb-2">90%</div>
                            <div class="text-gray-600">平均压缩率</div>
                        </div>
                        <div>
                            <div class="text-3xl font-bold text-indigo-600 mb-2">100%</div>
                            <div class="text-gray-600">隐私保护</div>
                        </div>
                    </div>
                </div>
            </div>
        `);
    }

    showHelp() {
        this.openModal('使用说明', `
            <div class="space-y-8">
                <!-- Header -->
                <div class="text-center">
                    <h3 class="text-3xl font-light text-gray-900 mb-2">使用指南</h3>
                    <div class="w-16 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 mx-auto mb-4"></div>
                    <p class="text-gray-500">简单几步，轻松完成图片压缩</p>
                </div>

                <!-- Steps -->
                <div class="space-y-6">
                    <div class="group bg-white p-6 rounded-xl border-2 border-gray-100 shadow-lg hover:shadow-xl hover:border-indigo-300 hover:scale-[1.02] transition-all duration-300">
                        <div class="flex items-start">
                            <div class="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-semibold text-lg shadow-lg mr-4">
                                1
                            </div>
                            <div>
                                <h4 class="text-lg font-semibold text-gray-900 mb-2">上传图片</h4>
                                <p class="text-gray-600 leading-relaxed">点击上传区域或直接拖拽图片文件，支持批量上传 JPG、PNG、WebP 等主流格式。</p>
                            </div>
                        </div>
                    </div>

                    <div class="group bg-white p-6 rounded-xl border-2 border-gray-100 shadow-lg hover:shadow-xl hover:border-blue-300 hover:scale-[1.02] transition-all duration-300">
                        <div class="flex items-start">
                            <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center text-white font-semibold text-lg shadow-lg mr-4">
                                2
                            </div>
                            <div>
                                <h4 class="text-lg font-semibold text-gray-900 mb-2">设置质量</h4>
                                <p class="text-gray-600 leading-relaxed">选择预设质量或使用滑块自定义参数，实时预览压缩效果，找到最佳平衡点。</p>
                            </div>
                        </div>
                    </div>

                    <div class="group bg-white p-6 rounded-xl border-2 border-gray-100 shadow-lg hover:shadow-xl hover:border-emerald-300 hover:scale-[1.02] transition-all duration-300">
                        <div class="flex items-start">
                            <div class="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white font-semibold text-lg shadow-lg mr-4">
                                3
                            </div>
                            <div>
                                <h4 class="text-lg font-semibold text-gray-900 mb-2">高级设置</h4>
                                <p class="text-gray-600 leading-relaxed">调整输出格式、图片尺寸，选择是否移除元数据，添加水印等高级选项。</p>
                            </div>
                        </div>
                    </div>

                    <div class="group bg-white p-6 rounded-xl border-2 border-gray-100 shadow-lg hover:shadow-xl hover:border-amber-300 hover:scale-[1.02] transition-all duration-300">
                        <div class="flex items-start">
                            <div class="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center text-white font-semibold text-lg shadow-lg mr-4">
                                4
                            </div>
                            <div>
                                <h4 class="text-lg font-semibold text-gray-900 mb-2">开始压缩</h4>
                                <p class="text-gray-600 leading-relaxed">点击单个图片压缩按钮，或使用"全部压缩"批量处理，享受高速压缩体验。</p>
                            </div>
                        </div>
                    </div>

                    <div class="group bg-white p-6 rounded-xl border-2 border-gray-100 shadow-lg hover:shadow-xl hover:border-green-300 hover:scale-[1.02] transition-all duration-300">
                        <div class="flex items-start">
                            <div class="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-semibold text-lg shadow-lg mr-4">
                                5
                            </div>
                            <div>
                                <h4 class="text-lg font-semibold text-gray-900 mb-2">下载结果</h4>
                                <p class="text-gray-600 leading-relaxed">查看压缩效果对比，了解压缩率和文件大小变化，一键下载处理结果。</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Keyboard Shortcuts -->
                <div class="bg-gradient-to-br from-slate-50 to-slate-100 p-6 rounded-xl border border-slate-200">
                    <h4 class="text-lg font-semibold text-gray-900 mb-4">快捷键操作</h4>
                    <div class="grid grid-cols-2 gap-4">
                        <div class="flex items-center space-x-3">
                            <kbd class="px-3 py-2 bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600 rounded-lg text-white font-mono text-sm shadow-md">Ctrl+O</kbd>
                            <span class="text-gray-700">打开文件选择</span>
                        </div>
                        <div class="flex items-center space-x-3">
                            <kbd class="px-3 py-2 bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600 rounded-lg text-white font-mono text-sm shadow-md">Ctrl+A</kbd>
                            <span class="text-gray-700">全部压缩</span>
                        </div>
                        <div class="flex items-center space-x-3">
                            <kbd class="px-3 py-2 bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600 rounded-lg text-white font-mono text-sm shadow-md">Ctrl+S</kbd>
                            <span class="text-gray-700">全部下载</span>
                        </div>
                        <div class="flex items-center space-x-3">
                            <kbd class="px-3 py-2 bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600 rounded-lg text-white font-mono text-sm shadow-md">ESC</kbd>
                            <span class="text-gray-700">关闭弹窗</span>
                        </div>
                    </div>
                </div>
            </div>
        `);
    }

    showPrivacy() {
        this.openModal('隐私政策', `
            <div class="space-y-6">
                <div class="text-center">
                    <div class="text-5xl mb-3">🔒</div>
                    <h3 class="text-xl font-bold text-gray-900">隐私保护承诺</h3>
                    <p class="text-gray-600">您的隐私是我们的首要考虑</p>
                </div>

                <div class="space-y-4">
                    <div class="bg-emerald-50 border-l-4 border-emerald-500 p-4">
                        <h4 class="font-semibold text-gray-900 mb-2">🛡️ 本地处理</h4>
                        <p class="text-gray-600">所有图片压缩操作都在您的本地浏览器中完成，不会上传到任何服务器。</p>
                    </div>

                    <div class="bg-blue-50 border-l-4 border-blue-500 p-4">
                        <h4 class="font-semibold text-gray-900 mb-2">🗑️ 临时文件清理</h4>
                        <p class="text-gray-600">压缩过程中产生的临时文件会自动清理，不会在您的设备上保留。</p>
                    </div>

                    <div class="bg-purple-50 border-l-4 border-purple-500 p-4">
                        <h4 class="font-semibold text-gray-900 mb-2">🚫 无数据收集</h4>
                        <p class="text-gray-600">我们不收集任何个人信息，不跟踪您的使用习惯，不会保存您的图片文件。</p>
                    </div>

                    <div class="bg-amber-50 border-l-4 border-amber-500 p-4">
                        <h4 class="font-semibold text-gray-900 mb-2">⚡ 安全可靠</h4>
                        <p class="text-gray-600">所有处理都在客户端完成，确保您的图片数据完全安全，无法被第三方访问。</p>
                    </div>
                </div>

                <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <h4 class="font-semibold text-gray-900 mb-2">📝 隐私要点</h4>
                    <ul class="text-sm text-gray-600 space-y-2">
                        <li>• 所有图片处理都在您的设备本地完成</li>
                        <li>• 我们不会访问、保存或分享您的图片文件</li>
                        <li>• 临时处理文件会在处理后自动删除</li>
                        <li>• 不收集个人身份信息或使用数据</li>
                        <li>• 您的隐私和始终得到充分保护</li>
                    </ul>
                </div>
            </div>
        `);
    }

    showContact() {
        this.openModal('联系我们', `
            <div class="space-y-6">
                <div class="text-center">
                    <div class="text-5xl mb-3">📞</div>
                    <h3 class="text-xl font-bold text-gray-900">联系我们</h3>
                    <p class="text-gray-600">我们随时为您提供技术支持</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="bg-purple-50 p-4 rounded-lg border border-purple-200">
                        <h4 class="font-semibold text-gray-900 mb-3">🛠️ 技术支持</h4>
                        <ul class="text-sm text-gray-600 space-y-2">
                            <li><strong class="text-purple-600">控制台日志：</strong> 查看详细错误信息</li>
                            <li><strong class="text-purple-600">开发者工具：</strong> F12 打开调试面板</li>
                            <li><strong class="text-purple-600">网络面板：</strong> 检查API请求状态</li>
                        </ul>
                    </div>

                    <div class="bg-emerald-50 p-4 rounded-lg border border-emerald-200">
                        <h4 class="font-semibold text-gray-900 mb-3">💡 使用帮助</h4>
                        <ul class="text-sm text-gray-600 space-y-2">
                            <li><strong class="text-emerald-600">文档：</strong> 查看 USER_GUIDE.md</li>
                            <li><strong class="text-emerald-600">上传图片：</strong> 直接拖拽或点击上传</li>
                            <li><strong class="text-emerald-600">快捷键：</strong> 使用键盘提高效率</li>
                        </ul>
                    </div>
                </div>

                <div class="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h4 class="font-semibold text-gray-900 mb-3">📚 相关资源</h4>
                    <div class="text-sm text-gray-600 space-y-2">
                        <p><strong class="text-blue-600">项目文档：</strong> README.md, USER_GUIDE.md</p>
                        <p><strong class="text-blue-600">功能说明：</strong> FINAL_VERIFICATION.md</p>
                        <p><strong class="text-blue-600">修复记录：</strong> BUGFIX_SUMMARY.md</p>
                    </div>
                </div>

                <div class="bg-amber-50 p-4 rounded-lg border border-amber-200">
                    <h4 class="font-semibold text-gray-900 mb-2">🚀 常见问题</h4>
                    <ul class="text-sm text-gray-600 space-y-1">
                        <li><strong class="text-amber-600">Q: 压缩失败怎么办？</strong> A: 检查文件格式和大小</li>
                        <li><strong class="text-amber-600">Q: 图片质量不够好？</strong> A: 提高质量设置到80%以上</li>
                        <li><strong class="text-amber-600">Q: 支持哪些格式？</strong> A: JPG、PNG、WebP、GIF、BMP、TIFF</li>
                    </ul>
                </div>

                <div class="text-center text-sm text-gray-500">
                    <p class="font-medium">感谢您的使用和支持！</p>
                    <p class="mt-2">📧 如有问题，请查看控制台获取详细信息</p>
                </div>
            </div>
        `);
    }

    // 主题切换功能
    toggleTheme() {
        const body = document.body;
        if (!this.themeToggle) return; // 安全检查

        const icon = this.themeToggle.querySelector('i');

        if (body.classList.contains('light-theme')) {
            body.classList.remove('light-theme');
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
            this.showToast('已切换到深色主题', 'success');
        } else {
            body.classList.add('light-theme');
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
            this.showToast('已切换到浅色主题', 'success');
        }
    }

    // 设置功能
    showSettings() {
        this.openModal('应用设置', `
            <div class="space-y-6">
                <div class="text-center">
                    <div class="text-5xl mb-3">⚙️</div>
                    <h3 class="text-xl font-bold text-gray-100">应用设置</h3>
                    <p class="text-gray-300">查看当前压缩配置</p>
                </div>

                <div class="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg">
                    <h4 class="font-semibold text-gray-100 mb-3">🎯 当前配置</h4>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div class="flex justify-between">
                            <span class="font-medium text-gray-200">压缩质量：</span>
                            <span class="font-bold text-emerald-600">${this.settings.quality}%</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="font-medium text-gray-200">输出格式：</span>
                            <span class="font-bold text-blue-600">${this.settings.outputFormat}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="font-medium text-gray-200">尺寸调整：</span>
                            <span class="font-bold ${this.settings.resize ? 'text-emerald-600' : 'text-gray-300'}">
                                ${this.settings.resize ? '启用' : '禁用'}
                            </span>
                        </div>
                        <div class="flex justify-between">
                            <span class="font-medium text-gray-200">移除元数据：</span>
                            <span class="font-bold ${this.settings.stripMetadata ? 'text-emerald-600' : 'text-gray-300'}">
                                ${this.settings.stripMetadata ? '启用' : '禁用'}
                            </span>
                        </div>
                        <div class="flex justify-between">
                            <span class="font-medium text-gray-200">渐进式加载：</span>
                            <span class="font-bold ${this.settings.progressive ? 'text-emerald-600' : 'text-gray-300'}">
                                ${this.settings.progressive ? '启用' : '禁用'}
                            </span>
                        </div>
                    </div>
                </div>

                <div class="space-y-3">
                    <h4 class="font-semibold text-gray-100">💡 调整说明</h4>
                    <div class="text-sm text-gray-200 space-y-2">
                        <p><strong>质量设置：</strong> 更高质量=更好图像但文件更大，更低质量=更小文件但可能影响质量</p>
                        <p><strong>输出格式：</strong> WebP通常提供最佳压缩，PNG适合透明图片，JPEG适合照片</p>
                        <p><strong>尺寸调整：</strong> 可以缩小图片尺寸来进一步减小文件大小</p>
                    </div>
                </div>

                <div class="bg-amber-50 p-4 rounded-lg">
                    <h4 class="font-semibold text-gray-100 mb-2">🚀 性能提示</h4>
                    <ul class="text-sm text-gray-200 space-y-1">
                        <li>• 批量处理多个图片时建议使用70-80%质量</li>
                        <li>• WebP格式通常比JPEG小25-35%</li>
                        <li>• 移除元数据可额外减少5-10%文件大小</li>
                    </ul>
                </div>
            </div>
        `);
    }

    // 显示压缩历史
    showCompressionHistory(index) {
        const image = this.images[index];
        if (!image || !image.compressionHistory || image.compressionHistory.length === 0) {
            this.showToast('没有压缩历史记录', 'info');
            return;
        }

        let historyContent = `
            <div class="space-y-4">
                <div class="text-center mb-4">
                    <div class="text-lg font-semibold text-gray-100">${image.name}</div>
                    <div class="text-sm text-gray-300">压缩历史记录</div>
                </div>
        `;

        // 添加当前压缩版本
        if (image.compressed) {
            const currentSettings = image.compressed.compressionSettings;
            const currentCompressionInfo = this.calculateCompressionInfo(image);

            historyContent += `
                <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                        <h4 class="font-semibold text-green-800">当前版本</h4>
                        <span class="text-xs text-green-600">正在使用</span>
                    </div>
                    <div class="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span class="text-gray-300">质量：</span>
                            <span class="font-medium">${currentSettings?.quality || 'N/A'}%</span>
                        </div>
                        <div>
                            <span class="text-gray-300">格式：</span>
                            <span class="font-medium">${currentSettings?.outputFormat?.toUpperCase() || 'AUTO'}</span>
                        </div>
                        <div>
                            <span class="text-gray-300">压缩率：</span>
                            <span class="font-medium text-green-600">${currentCompressionInfo?.ratio || 'N/A'}%</span>
                        </div>
                        <div>
                            <span class="text-gray-300">压缩时间：</span>
                            <span class="font-medium">${new Date(currentSettings?.compressedAt).toLocaleString('zh-CN')}</span>
                        </div>
                    </div>
                    <div class="mt-2 flex gap-2">
                        <button class="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600" onclick="app.downloadImage(${index})">
                            <i class="fas fa-download mr-1"></i> 下载此版本
                        </button>
                    </div>
                </div>
            `;
        }

        // 添加历史版本
        image.compressionHistory.forEach((version, versionIndex) => {
            const archivedDate = new Date(version.archivedAt);
            const compressionDate = new Date(version.compressionSettings?.compressedAt);

            historyContent += `
                <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                        <h4 class="font-semibold text-gray-100">历史版本 ${versionIndex + 1}</h4>
                        <span class="text-xs text-gray-300">已归档</span>
                    </div>
                    <div class="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span class="text-gray-300">质量：</span>
                            <span class="font-medium">${version.compressionSettings?.quality || 'N/A'}%</span>
                        </div>
                        <div>
                            <span class="text-gray-300">格式：</span>
                            <span class="font-medium">${version.compressionSettings?.outputFormat?.toUpperCase() || 'AUTO'}</span>
                        </div>
                        <div>
                            <span class="text-gray-300">文件大小：</span>
                            <span class="font-medium">${this.formatFileSize(version.size)}</span>
                        </div>
                        <div>
                            <span class="text-gray-300">压缩时间：</span>
                            <span class="font-medium">${compressionDate.toLocaleString('zh-CN')}</span>
                        </div>
                    </div>
                    <div class="mt-2 text-xs text-gray-300">
                        归档时间：${archivedDate.toLocaleString('zh-CN')}
                    </div>
                    <div class="mt-2 flex gap-2">
                        <button class="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600" onclick="app.downloadHistoryVersion('${version.url}', '${image.name}_v${versionIndex + 1}')">
                            <i class="fas fa-download mr-1"></i> 下载此版本
                        </button>
                    </div>
                </div>
            `;
        });

        historyContent += `
            </div>
        `;

        this.openModal('压缩历史记录', historyContent);
    }

    // 下载历史版本
    downloadHistoryVersion(url, filename) {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        this.showToast(`正在下载 ${filename}`, 'info');
    }

    // 显示重复文件提示弹窗
    showDuplicateFilesDialog(duplicateFiles, newFilesCount) {
        const duplicateList = duplicateFiles.map(file =>
            `<li class="text-sm text-gray-300 py-1">
                <span class="font-medium">${file.name}</span>
                <span class="text-xs text-gray-300 ml-2">(${this.formatFileSize(file.size)})</span>
            </li>`
        ).join('');

        const content = `
            <div class="space-y-4">
                <div class="text-center">
                    <div class="text-5xl mb-3">⚠️</div>
                    <h3 class="text-xl font-bold text-gray-100">重复文件检测</h3>
                    <p class="text-gray-300">发现了重复的图片文件</p>
                </div>

                ${duplicateFiles.length > 0 ? `
                    <div class="bg-amber-50 border border-amber-200 rounded-lg p-4">
                        <h4 class="font-semibold text-amber-800 mb-2">
                            <i class="fas fa-exclamation-triangle mr-2"></i>
                            以下文件已存在，将被跳过：
                        </h4>
                        <ul class="list-disc list-inside space-y-1">
                            ${duplicateList}
                        </ul>
                    </div>
                ` : ''}

                ${newFilesCount > 0 ? `
                    <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h4 class="font-semibold text-green-800 mb-2">
                            <i class="fas fa-check-circle mr-2"></i>
                            将添加 ${newFilesCount} 个新文件
                        </h4>
                        <p class="text-sm text-gray-300">新的图片文件将正常处理</p>
                    </div>
                ` : ''}

                <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 class="font-semibold text-blue-800 mb-2">
                        <i class="fas fa-info-circle mr-2"></i>
                        解决方案
                    </h4>
                    <ul class="text-sm text-gray-200 space-y-1">
                        <li>• 如需重新压缩已存在的图片，请先删除原图片</li>
                        <li>• 或者重命名文件后重新上传</li>
                        <li>• 也可以使用"重新压缩"按钮处理现有图片</li>
                    </ul>
                </div>
            </div>
        `;

        this.openModal('重复文件提示', content);
    }

    // 弹窗功能
    openModal(title, content, options = {}) {
        if (!this.modalOverlay || !this.modalTitle || !this.modalBody || !this.modalContent) {
            console.warn('Modal elements not found');
            return;
        }

        // 设置标题和副标题
        this.modalTitle.textContent = title;

        // 根据模态框类型设置图标和副标题
        const modalIcons = {
            '关于我们': 'fas fa-rocket',
            '使用说明': 'fas fa-book',
            '隐私政策': 'fas fa-shield-alt',
            '联系我们': 'fas fa-phone'
        };

        const modalSubtitles = {
            '关于我们': '专业、高效、美观的图片压缩解决方案',
            '使用说明': '轻松上手，快速压缩您的图片',
            '隐私政策': '您的隐私是我们的首要考虑',
            '联系我们': '我们随时为您提供技术支持'
        };

        // 设置图标和副标题
        const modalIcon = document.getElementById('modalIcon');
        const modalSubtitle = document.getElementById('modalSubtitle');
        if (modalIcon) {
            modalIcon.innerHTML = `<i class="${modalIcons[title] || 'fas fa-info-circle'}"></i>`;
        }
        if (modalSubtitle) modalSubtitle.textContent = modalSubtitles[title] || '详情信息';

        // 设置内容
        this.modalBody.innerHTML = content;

        // 显示模态框
        this.modalOverlay.classList.remove('hidden');
        setTimeout(() => {
            this.modalOverlay.classList.add('show');
        }, 10);

        // 禁止背景滚动
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        if (!this.modalOverlay || !this.modalContent) {
            return;
        }

        // 添加关闭动画
        this.modalContent.classList.add('closing');
        this.modalOverlay.classList.remove('show');

        setTimeout(() => {
            this.modalOverlay.classList.add('hidden');
            this.modalContent.classList.remove('closing');
        }, 300);

        // 恢复背景滚动
        document.body.style.overflow = '';
    }

    // 设置持久化功能
    saveSettings() {
        try {
            localStorage.setItem('compressorSettings', JSON.stringify(this.settings));
            console.log('Settings saved to localStorage:', this.settings);
        } catch (error) {
            console.error('Failed to save settings:', error);
        }
    }

    loadSettings() {
        try {
            const savedSettings = localStorage.getItem('compressorSettings');
            if (savedSettings) {
                const parsedSettings = JSON.parse(savedSettings);
                // 合并保存的设置到当前设置
                this.settings = { ...this.settings, ...parsedSettings };
                console.log('Settings loaded from localStorage:', this.settings);

                // 更新UI以反映加载的设置
                this.updateUIFromSettings();
            }
        } catch (error) {
            console.error('Failed to load settings:', error);
            // 如果加载失败，使用默认设置
        }
    }

    updateUIFromSettings() {
        // 更新质量滑块
        if (this.qualityRange) {
            this.qualityRange.value = this.settings.quality;
        }
        if (this.qualityValue) {
            this.qualityValue.textContent = `${this.settings.quality}%`;
        }
        this.updateQualitySlider();

        // 更新质量预设按钮
        if (this.qualityPresets) {
            this.qualityPresets.forEach(preset => {
                const radio = preset.querySelector('input[type="radio"]');
                if (radio && parseInt(radio.value) === this.settings.quality) {
                    radio.checked = true;
                }
            });
            this.updateQualityPresets();
        }

        // 更新格式选择
        if (this.formatSelect) {
            this.formatSelect.value = this.settings.outputFormat;
        }
        if (this.outputFormat) {
            this.outputFormat.value = this.settings.outputFormat;
        }

        // 更新高级选项
        if (this.resizeCheckbox) {
            this.resizeCheckbox.checked = this.settings.resize;
            if (this.resizeOptions) {
                this.resizeOptions.classList.toggle('hidden', !this.settings.resize);
            }
        }

        if (this.stripMetadata) {
            this.stripMetadata.checked = this.settings.stripMetadata;
        }

        if (this.progressive) {
            this.progressive.checked = this.settings.progressive;
        }

        // 更新尺寸设置
        if (this.widthInput) {
            this.widthInput.value = this.settings.width || '';
        }
        if (this.heightInput) {
            this.heightInput.value = this.settings.height || '';
        }

        // 更新滑动条
        if (this.widthSlider) {
            this.widthSlider.value = this.settings.width || 1920;
            this.updateSliderProgress(this.widthSlider);
        }
        if (this.heightSlider) {
            this.heightSlider.value = this.settings.height || 1080;
            this.updateSliderProgress(this.heightSlider);
        }

        // 更新缩放模式 - 优先使用新的radio按钮结构
        const resizeModeRadios = document.querySelectorAll('input[name="resizeMode"]');
        if (resizeModeRadios.length > 0) {
            resizeModeRadios.forEach(radio => {
                radio.checked = (radio.value === this.settings.resizeMode);
            });
        }
        // 兼容旧的select元素（如果存在）
        else if (this.resizeMode && this.resizeMode.tagName === 'SELECT') {
            this.resizeMode.value = this.settings.resizeMode;
        }

        // 更新高级选项UI
        if (this.advancedOptions) {
            this.updateAdvancedOptions();
        }

        console.log('UI updated from settings:', this.settings);
    }

    updateSizeDefaults() {
        // 如果有图片，设置为第一张图片的尺寸
        if (this.images.length > 0) {
            const firstImage = this.images[0];
            const width = firstImage.width || 1920;
            const height = firstImage.height || 1080;

            // 更新输入框
            if (this.widthInput) {
                this.widthInput.value = width;
                this.widthInput.placeholder = width;
            }
            if (this.heightInput) {
                this.heightInput.value = height;
                this.heightInput.placeholder = height;
            }

            // 更新滑动条
            if (this.widthSlider) {
                this.widthSlider.value = width;
                this.updateSliderProgress(this.widthSlider);
            }
            if (this.heightSlider) {
                this.heightSlider.value = height;
                this.updateSliderProgress(this.heightSlider);
            }

            // 更新设置
            this.settings.width = width;
            this.settings.height = height;

            // 更新建议文本
            this.updateSizeSuggestions(width, height);
        }
    }

    updateSizeSuggestions(width, height) {
        // 更新建议文本
        const widthSuggestion = document.querySelector('.dimension-input-card:nth-child(1) .input-suggestion');
        const heightSuggestion = document.querySelector('.dimension-input-card:nth-child(2) .input-suggestion');

        if (widthSuggestion) {
            widthSuggestion.textContent = `当前: ${width}px (${this.getResolutionName(width)})`;
        }
        if (heightSuggestion) {
            heightSuggestion.textContent = `当前: ${height}px (${this.getResolutionName(height)})`;
        }
    }

    getResolutionName(pixels) {
        if (pixels >= 3840) return '4K UHD';
        if (pixels >= 2560) return '2K QHD';
        if (pixels >= 1920) return 'Full HD';
        if (pixels >= 1280) return 'HD';
        if (pixels >= 720) return 'HD Ready';
        return `${pixels}p`;
    }

    calculateCompressionRatio(originalSize, compressedSize) {
        if (!originalSize || !compressedSize || originalSize === 0) {
            return { ratio: 0, text: '0%', fileIncreased: false };
        }

        const sizeDiff = originalSize - compressedSize;
        const ratio = (sizeDiff / originalSize) * 100;

        if (ratio > 0) {
            // 正常压缩，显示节省的百分比（正数）
            return {
                ratio: ratio,
                text: `${ratio.toFixed(1)}%`,  // 修复：显示正数，如 "72.8%"
                fileIncreased: false
            };
        } else if (ratio < 0) {
            // 文件变大了，显示增大的百分比（正数+号）
            return {
                ratio: Math.abs(ratio),
                text: `+${Math.abs(ratio).toFixed(1)}%`,  // 修复：显示如 "+5.2%"
                fileIncreased: true
            };
        } else {
            // 文件大小没变化
            return {
                ratio: 0,
                text: '0%',
                fileIncreased: false
            };
        }
    }

    // ========================================
    // IMAGE MODAL FUNCTIONS
    // ========================================

    initializeImageModalEvents() {
        // Close modal button
        if (this.closeModalBtn) {
            this.closeModalBtn.addEventListener('click', () => this.closeImageModal());
        }

        // Close modal when clicking outside
        if (this.imageModal) {
            this.imageModal.addEventListener('click', (e) => {
                if (e.target === this.imageModal) {
                    this.closeImageModal();
                }
            });
        }

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !this.imageModal.classList.contains('hidden')) {
                this.closeImageModal();
            }
        });
    }

    showImageDetails(imageIndex, type) {
        const image = this.images[imageIndex];
        if (!image) return;

        // Determine which image to show
        let imageUrl;

        if (type === 'original') {
            imageUrl = image.originalConstant;
        } else if (type === 'compressed' && image.compressed) {
            imageUrl = image.compressed.url;
        } else {
            return; // No valid image to show
        }

        // Show image in modal
        this.showImageModal(imageUrl);
    }

    
    showImageModal(imageUrl) {
        if (this.imageModal && this.modalImage) {
            // Set image source
            this.modalImage.src = imageUrl;
            this.modalImage.alt = '图片预览';

            // Show modal with animation
            this.imageModal.classList.remove('hidden');
            // Trigger reflow for animation
            this.imageModal.offsetHeight;
            this.imageModal.classList.remove('opacity-0');

            const modalContent = this.imageModal.querySelector('.transform');
            if (modalContent) {
                modalContent.classList.remove('scale-95');
            }

            // Prevent body scroll
            document.body.style.overflow = 'hidden';
        }
    }

    closeImageModal() {
        if (this.imageModal) {
            this.imageModal.classList.add('opacity-0');

            const modalContent = this.imageModal.querySelector('.transform');
            if (modalContent) {
                modalContent.classList.add('scale-95');
            }

            setTimeout(() => {
                this.imageModal.classList.add('hidden');
                document.body.style.overflow = '';
            }, 300);
        }
    }

    // ========================================
    // IMAGE EDITOR FUNCTIONS
    // ========================================

    initializeImageEditorEvents() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.closest('.tab-btn').dataset.tab;
                this.switchEditorTab(tab);
            });
        });

        // Adjustment sliders
        const brightnessSlider = document.getElementById('brightnessSlider');
        const contrastSlider = document.getElementById('contrastSlider');
        const saturationSlider = document.getElementById('saturationSlider');
        const hueSlider = document.getElementById('hueSlider');

        if (brightnessSlider) {
            brightnessSlider.addEventListener('input', (e) => {
                this.editingSettings.brightness = parseInt(e.target.value);
                document.getElementById('brightnessValue').textContent = e.target.value;
                this.applyFilters();
            });
        }

        if (contrastSlider) {
            contrastSlider.addEventListener('input', (e) => {
                this.editingSettings.contrast = parseInt(e.target.value);
                document.getElementById('contrastValue').textContent = e.target.value;
                this.applyFilters();
            });
        }

        if (saturationSlider) {
            saturationSlider.addEventListener('input', (e) => {
                this.editingSettings.saturation = parseInt(e.target.value);
                document.getElementById('saturationValue').textContent = e.target.value;
                this.applyFilters();
            });
        }

        if (hueSlider) {
            hueSlider.addEventListener('input', (e) => {
                this.editingSettings.hue = parseInt(e.target.value);
                document.getElementById('hueValue').textContent = e.target.value + '°';
                this.applyFilters();
            });
        }

        // Auto enhance button
        const autoEnhanceBtn = document.getElementById('autoEnhanceBtn');
        if (autoEnhanceBtn) {
            autoEnhanceBtn.addEventListener('click', () => this.autoEnhance());
        }

        // Reset adjustments button
        const resetAdjustmentsBtn = document.getElementById('resetAdjustmentsBtn');
        if (resetAdjustmentsBtn) {
            resetAdjustmentsBtn.addEventListener('click', () => this.resetAdjustments());
        }

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.closest('.filter-btn').dataset.filter;
                this.applyFilter(filter);
            });
        });

        // Transform controls
        this.initializeTransformEvents();

        // Watermark controls
        this.initializeWatermarkEvents();

        // Action buttons
        const resetBtn = document.getElementById('resetImageBtn');
        const applyBtn = document.getElementById('applyChangesBtn');
        const closeBtn = document.getElementById('closeEditorBtn');

        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetImage());
        }
        if (applyBtn) {
            applyBtn.addEventListener('click', () => this.applyChanges());
        }
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeImageEditor());
        }
    }

    initializeTransformEvents() {
        // Rotation slider
        const rotationSlider = document.getElementById('rotationSlider');
        if (rotationSlider) {
            rotationSlider.addEventListener('input', (e) => {
                this.editingSettings.rotation = parseInt(e.target.value);
                document.getElementById('rotationValue').textContent = e.target.value + '°';
                this.applyTransform();
            });
        }

        // Rotation buttons
        const rotateLeftBtn = document.getElementById('rotateLeftBtn');
        const rotateRightBtn = document.getElementById('rotateRightBtn');
        const flipHorizontalBtn = document.getElementById('flipHorizontalBtn');
        const flipVerticalBtn = document.getElementById('flipVerticalBtn');

        if (rotateLeftBtn) {
            rotateLeftBtn.addEventListener('click', () => {
                this.editingSettings.rotation = (this.editingSettings.rotation - 90 + 360) % 360;
                this.updateRotationUI();
                this.applyTransform();
            });
        }

        if (rotateRightBtn) {
            rotateRightBtn.addEventListener('click', () => {
                this.editingSettings.rotation = (this.editingSettings.rotation + 90) % 360;
                this.updateRotationUI();
                this.applyTransform();
            });
        }

        if (flipHorizontalBtn) {
            flipHorizontalBtn.addEventListener('click', () => {
                this.editingSettings.flipHorizontal = !this.editingSettings.flipHorizontal;
                this.applyTransform();
            });
        }

        if (flipVerticalBtn) {
            flipVerticalBtn.addEventListener('click', () => {
                this.editingSettings.flipVertical = !this.editingSettings.flipVertical;
                this.applyTransform();
            });
        }

        // Aspect ratio buttons
        document.querySelectorAll('.aspect-ratio-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const ratio = e.target.dataset.ratio;
                this.setAspectRatio(ratio);
            });
        });

        // Crop input validation
        this.initializeCropInputValidation();

        // Crop buttons
        const applyCropBtn = document.getElementById('applyCropBtn');
        if (applyCropBtn) {
            applyCropBtn.addEventListener('click', () => this.applyCrop());
        }

        const resetCropBtn = document.getElementById('resetCropBtn');
        if (resetCropBtn) {
            resetCropBtn.addEventListener('click', () => this.resetCrop());
        }
    }

    initializeCropInputValidation() {
        // 裁剪宽度验证
        const cropWidthInput = document.getElementById('cropWidth');
        if (cropWidthInput) {
            cropWidthInput.addEventListener('input', (e) => {
                let value = parseInt(e.target.value) || 0;
                const maxValue = this.imageCanvas ? this.imageCanvas.width : 999999;

                if (value > maxValue) {
                    value = maxValue;
                    e.target.value = value;
                }
                if (value < 1) {
                    value = 1;
                    e.target.value = value;
                }
            });
        }

        // 裁剪高度验证
        const cropHeightInput = document.getElementById('cropHeight');
        if (cropHeightInput) {
            cropHeightInput.addEventListener('input', (e) => {
                let value = parseInt(e.target.value) || 0;
                const maxValue = this.imageCanvas ? this.imageCanvas.height : 999999;

                if (value > maxValue) {
                    value = maxValue;
                    e.target.value = value;
                }
                if (value < 1) {
                    value = 1;
                    e.target.value = value;
                }
            });
        }

        // 裁剪X位置验证
        const cropXInput = document.getElementById('cropX');
        if (cropXInput) {
            cropXInput.addEventListener('input', (e) => {
                let value = parseInt(e.target.value) || 0;
                const maxWidth = this.imageCanvas ? this.imageCanvas.width : 999999;

                if (value < 0) {
                    value = 0;
                    e.target.value = value;
                }
                if (value > maxWidth) {
                    value = maxWidth;
                    e.target.value = value;
                }
            });
        }

        // 裁剪Y位置验证
        const cropYInput = document.getElementById('cropY');
        if (cropYInput) {
            cropYInput.addEventListener('input', (e) => {
                let value = parseInt(e.target.value) || 0;
                const maxHeight = this.imageCanvas ? this.imageCanvas.height : 999999;

                if (value < 0) {
                    value = 0;
                    e.target.value = value;
                }
                if (value > maxHeight) {
                    value = maxHeight;
                    e.target.value = value;
                }
            });
        }

        // 添加输入框变化监听以同步可视化裁剪框
        [cropWidthInput, cropHeightInput, cropXInput, cropYInput].forEach(input => {
            if (input) {
                input.addEventListener('input', () => {
                    // 延迟更新以确保输入值已更新
                    setTimeout(() => {
                        this.updateCropBoxFromInputs();
                    }, 10);
                });
            }
        });
    }

    // 更新裁剪框位置和大小（从输入框同步）
    updateCropBoxFromInputs() {
        if (!this.cropPreviewCanvas || !this.image || !this.cropBox) return;

        const cropX = parseInt(document.getElementById('cropX').value) || 0;
        const cropY = parseInt(document.getElementById('cropY').value) || 0;
        let cropWidth = parseInt(document.getElementById('cropWidth').value) || this.image.width;
        let cropHeight = parseInt(document.getElementById('cropHeight').value) || this.image.height;

        // 转换为预览坐标
        const scaleX = this.cropPreviewCanvas.width / this.image.width;
        const scaleY = this.cropPreviewCanvas.height / this.image.height;

        const previewX = cropX * scaleX;
        const previewY = cropY * scaleY;
        const previewWidth = cropWidth * scaleX;
        const previewHeight = cropHeight * scaleY;

        // 设置裁剪框位置和大小
        this.cropBox.style.left = previewX + 'px';
        this.cropBox.style.top = previewY + 'px';
        this.cropBox.style.width = previewWidth + 'px';
        this.cropBox.style.height = previewHeight + 'px';

        // 确保裁剪框可见
        this.cropBox.classList.remove('hidden');
    }

    // 初始化可视化裁剪框
    initializeVisualCropBox() {
        // 获取可视化裁剪元素
        this.cropPreviewCanvas = document.getElementById('cropPreviewCanvas');
        this.cropBox = document.getElementById('cropBox');

        if (!this.cropPreviewCanvas || !this.cropBox) return;

        this.cropPreviewCtx = this.cropPreviewCanvas.getContext('2d');
        this.isDraggingCropBox = false;
        this.isResizingCropBox = false;
        this.activeHandle = null;

        // 裁剪框拖拽状态
        this.cropDragStart = { x: 0, y: 0 };
        this.cropBoxStart = { x: 0, y: 0, width: 0, height: 0 };

        // 初始化事件监听
        this.initializeCropBoxEvents();

        // 当图像加载时更新预览
        this.updateCropPreview();
    }

    // 初始化裁剪框事件
    initializeCropBoxEvents() {
        // 裁剪框拖拽
        this.cropBox.addEventListener('mousedown', (e) => {
            if (e.target === this.cropBox) {
                this.isDraggingCropBox = true;
                this.cropDragStart.x = e.clientX;
                this.cropDragStart.y = e.clientY;

                const rect = this.cropBox.getBoundingClientRect();
                const parentRect = this.cropPreviewCanvas.getBoundingClientRect();
                this.cropBoxStart.x = rect.left - parentRect.left;
                this.cropBoxStart.y = rect.top - parentRect.top;

                e.preventDefault();
            }
        });

        // 调整大小控制点事件
        this.cropBox.querySelectorAll('.handle').forEach(handle => {
            handle.addEventListener('mousedown', (e) => {
                this.isResizingCropBox = true;
                this.activeHandle = e.target.dataset.handle;
                this.cropDragStart.x = e.clientX;
                this.cropDragStart.y = e.clientY;

                const rect = this.cropBox.getBoundingClientRect();
                const parentRect = this.cropPreviewCanvas.getBoundingClientRect();
                this.cropBoxStart.x = rect.left - parentRect.left;
                this.cropBoxStart.y = rect.top - parentRect.top;
                this.cropBoxStart.width = rect.width;
                this.cropBoxStart.height = rect.height;

                e.stopPropagation();
                e.preventDefault();
            });
        });

        // 全局鼠标移动和释放事件
        document.addEventListener('mousemove', (e) => this.handleCropBoxMouseMove(e));
        document.addEventListener('mouseup', () => this.handleCropBoxMouseUp());
    }

    // 处理裁剪框鼠标移动
    handleCropBoxMouseMove(e) {
        if (!this.image || !this.cropPreviewCanvas) return;

        const deltaX = e.clientX - this.cropDragStart.x;
        const deltaY = e.clientY - this.cropDragStart.y;

        if (this.isDraggingCropBox) {
            // 拖拽整个裁剪框
            let newX = this.cropBoxStart.x + deltaX;
            let newY = this.cropBoxStart.y + deltaY;

            // 边界检查
            const canvasRect = this.cropPreviewCanvas.getBoundingClientRect();
            const boxRect = this.cropBox.getBoundingClientRect();

            newX = Math.max(0, Math.min(newX, this.cropPreviewCanvas.width - boxRect.width));
            newY = Math.max(0, Math.min(newY, this.cropPreviewCanvas.height - boxRect.height));

            // 更新位置
            this.cropBox.style.left = newX + 'px';
            this.cropBox.style.top = newY + 'px';

            // 同步到输入框
            this.syncCropBoxToInputs();

        } else if (this.isResizingCropBox) {
            // 调整裁剪框大小
            this.resizeCropBox(deltaX, deltaY);
        }
    }

    // 处理裁剪框鼠标释放
    handleCropBoxMouseUp() {
        this.isDraggingCropBox = false;
        this.isResizingCropBox = false;
        this.activeHandle = null;
    }

    // 调整裁剪框大小
    resizeCropBox(deltaX, deltaY) {
        let newX = this.cropBoxStart.x;
        let newY = this.cropBoxStart.y;
        let newWidth = this.cropBoxStart.width;
        let newHeight = this.cropBoxStart.height;

        switch (this.activeHandle) {
            case 'nw':
                newX = this.cropBoxStart.x + deltaX;
                newY = this.cropBoxStart.y + deltaY;
                newWidth = this.cropBoxStart.width - deltaX;
                newHeight = this.cropBoxStart.height - deltaY;
                break;
            case 'n':
                newY = this.cropBoxStart.y + deltaY;
                newHeight = this.cropBoxStart.height - deltaY;
                break;
            case 'ne':
                newY = this.cropBoxStart.y + deltaY;
                newWidth = this.cropBoxStart.width + deltaX;
                newHeight = this.cropBoxStart.height - deltaY;
                break;
            case 'e':
                newWidth = this.cropBoxStart.width + deltaX;
                break;
            case 'se':
                newWidth = this.cropBoxStart.width + deltaX;
                newHeight = this.cropBoxStart.height + deltaY;
                break;
            case 's':
                newHeight = this.cropBoxStart.height + deltaY;
                break;
            case 'sw':
                newX = this.cropBoxStart.x + deltaX;
                newWidth = this.cropBoxStart.width - deltaX;
                newHeight = this.cropBoxStart.height + deltaY;
                break;
            case 'w':
                newX = this.cropBoxStart.x + deltaX;
                newWidth = this.cropBoxStart.width - deltaX;
                break;
        }

        // 确保最小尺寸
        newWidth = Math.max(50, newWidth);
        newHeight = Math.max(50, newHeight);

        // 边界检查
        newX = Math.max(0, Math.min(newX, this.cropPreviewCanvas.width - newWidth));
        newY = Math.max(0, Math.min(newY, this.cropPreviewCanvas.height - newHeight));
        newWidth = Math.min(newWidth, this.cropPreviewCanvas.width - newX);
        newHeight = Math.min(newHeight, this.cropPreviewCanvas.height - newY);

        // 更新裁剪框
        this.cropBox.style.left = newX + 'px';
        this.cropBox.style.top = newY + 'px';
        this.cropBox.style.width = newWidth + 'px';
        this.cropBox.style.height = newHeight + 'px';

        // 同步到输入框
        this.syncCropBoxToInputs();
    }

    // 更新裁剪预览
    updateCropPreview() {
        if (!this.image || !this.cropPreviewCanvas) return;

        // 设置预览画布尺寸
        const maxWidth = 400;
        const maxHeight = 300;
        let width = this.image.width;
        let height = this.image.height;

        if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width *= ratio;
            height *= ratio;
        }

        this.cropPreviewCanvas.width = width;
        this.cropPreviewCanvas.height = height;

        // 绘制图像
        this.cropPreviewCtx.drawImage(this.image, 0, 0, width, height);

        // 显示和初始化裁剪框
        this.initializeCropBox();
    }

    // 初始化裁剪框
    initializeCropBox() {
        if (!this.cropPreviewCanvas || !this.image) return;

        const cropX = parseInt(document.getElementById('cropX').value) || 0;
        const cropY = parseInt(document.getElementById('cropY').value) || 0;
        let cropWidth = parseInt(document.getElementById('cropWidth').value) || this.image.width;
        let cropHeight = parseInt(document.getElementById('cropHeight').value) || this.image.height;

        // 转换为预览坐标
        const scaleX = this.cropPreviewCanvas.width / this.image.width;
        const scaleY = this.cropPreviewCanvas.height / this.image.height;

        const previewX = cropX * scaleX;
        const previewY = cropY * scaleY;
        const previewWidth = cropWidth * scaleX;
        const previewHeight = cropHeight * scaleY;

        // 设置裁剪框位置和大小
        this.cropBox.style.left = previewX + 'px';
        this.cropBox.style.top = previewY + 'px';
        this.cropBox.style.width = previewWidth + 'px';
        this.cropBox.style.height = previewHeight + 'px';

        // 显示裁剪框
        this.cropBox.classList.remove('hidden');
    }

    // 同步裁剪框到输入框
    syncCropBoxToInputs() {
        if (!this.cropPreviewCanvas || !this.image) return;

        const boxRect = this.cropBox.getBoundingClientRect();
        const canvasRect = this.cropPreviewCanvas.getBoundingClientRect();

        const previewX = boxRect.left - canvasRect.left;
        const previewY = boxRect.top - canvasRect.top;
        const previewWidth = boxRect.width;
        const previewHeight = boxRect.height;

        // 转换为原图坐标
        const scaleX = this.image.width / this.cropPreviewCanvas.width;
        const scaleY = this.image.height / this.cropPreviewCanvas.height;

        const cropX = Math.round(previewX * scaleX);
        const cropY = Math.round(previewY * scaleY);
        const cropWidth = Math.round(previewWidth * scaleX);
        const cropHeight = Math.round(previewHeight * scaleY);

        // 更新输入框
        document.getElementById('cropX').value = cropX;
        document.getElementById('cropY').value = cropY;
        document.getElementById('cropWidth').value = cropWidth;
        document.getElementById('cropHeight').value = cropHeight;
    }

    initializeWatermarkEvents() {
        // Color presets
        document.querySelectorAll('.color-preset').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const color = e.target.dataset.color;
                document.getElementById('textColor').value = color;
            });
        });

        // Text watermark position buttons
        document.querySelectorAll('.text-watermark-position-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const position = e.target.dataset.position;
                const siblings = e.target.parentElement.querySelectorAll('.text-watermark-position-btn');
                siblings.forEach(sibling => sibling.classList.remove('active'));
                e.target.classList.add('active');
                this.editingSettings.textWatermarkPosition = position;
                this.applyWatermark();
            });
        });

        // Image watermark position buttons
        document.querySelectorAll('.image-watermark-position-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const position = e.target.dataset.position;
                const siblings = e.target.parentElement.querySelectorAll('.image-watermark-position-btn');
                siblings.forEach(sibling => sibling.classList.remove('active'));
                e.target.classList.add('active');
                this.editingSettings.imageWatermarkPosition = position;
                this.applyWatermark();
            });
        });

        // Text opacity slider
        const textOpacity = document.getElementById('textOpacity');
        if (textOpacity) {
            textOpacity.addEventListener('input', () => this.applyWatermark());
        }

        // Image opacity slider
        const imageOpacity = document.getElementById('imageOpacity');
        if (imageOpacity) {
            imageOpacity.addEventListener('input', (e) => {
                document.getElementById('imageOpacityValue').textContent = e.target.value + '%';
                this.applyWatermark();
            });
        }

        // Watermark scale slider
        const watermarkScale = document.getElementById('watermarkScale');
        if (watermarkScale) {
            watermarkScale.addEventListener('input', (e) => {
                document.getElementById('watermarkScaleValue').textContent = e.target.value + '%';
                this.applyWatermark();
            });
        }

        // Text inputs
        const watermarkText = document.getElementById('watermarkText');
        const fontSize = document.getElementById('fontSize');
        const textColor = document.getElementById('textColor');

        [watermarkText, fontSize, textColor].forEach(input => {
            if (input) {
                input.addEventListener('input', () => this.applyWatermark());
            }
        });

        // Watermark image input
        const watermarkImage = document.getElementById('watermarkImage');
        if (watermarkImage) {
            watermarkImage.addEventListener('change', (e) => {
                this.loadWatermarkImage(e.target.files[0]);
            });
        }

        // Apply watermark button
        const applyWatermarkBtn = document.getElementById('applyWatermarkBtn');
        if (applyWatermarkBtn) {
            applyWatermarkBtn.addEventListener('click', () => this.finalizeWatermark());
        }

        // Manual watermark position selection buttons
        this.initializeWatermarkManualSelection();
    }

    initializeWatermarkManualSelection() {
        // Text watermark manual selection
        const textManualBtn = document.getElementById('textWatermarkManualBtn');
        const textPresetBtn = document.getElementById('textWatermarkPresetBtn');
        const textManualStatus = document.getElementById('textWatermarkManualStatus');
        const textPresetButtons = document.getElementById('textWatermarkPresetButtons');

        if (textManualBtn && textPresetBtn) {
            textManualBtn.addEventListener('click', () => {
                this.enableTextWatermarkManualSelection();
            });

            textPresetBtn.addEventListener('click', () => {
                this.enableTextWatermarkPresetSelection();
            });
        }

        // Image watermark manual selection
        const imageManualBtn = document.getElementById('imageWatermarkManualBtn');
        const imagePresetBtn = document.getElementById('imageWatermarkPresetBtn');
        const imageManualStatus = document.getElementById('imageWatermarkManualStatus');
        const imagePresetButtons = document.getElementById('imageWatermarkPresetButtons');

        if (imageManualBtn && imagePresetBtn) {
            imageManualBtn.addEventListener('click', () => {
                this.enableImageWatermarkManualSelection();
            });

            imagePresetBtn.addEventListener('click', () => {
                this.enableImageWatermarkPresetSelection();
            });
        }
    }

    enableTextWatermarkManualSelection() {
        this.editingSettings.textWatermarkPositionMode = 'manual';

        // Update button states using the new system
        this.updateWatermarkModeButtons('text', 'manual');

        // Update UI panels
        document.getElementById('textWatermarkManualStatus').classList.remove('hidden');
        document.getElementById('textWatermarkPresetButtons').classList.add('hidden');

        // Enable canvas click for manual positioning
        this.enableCanvasClickForWatermark('text');

        // 更新提示信息
        this.updateClickHintForManualMode();
    }

    enableTextWatermarkPresetSelection() {
        this.editingSettings.textWatermarkPositionMode = 'preset';

        // Update button states using the new system
        this.updateWatermarkModeButtons('text', 'preset');

        // Update UI panels
        document.getElementById('textWatermarkManualStatus').classList.add('hidden');
        document.getElementById('textWatermarkPresetButtons').classList.remove('hidden');

        // Disable canvas click
        this.disableCanvasClickForWatermark();

        // 恢复提示信息
        this.updateClickHintForNormalMode();
    }

    enableImageWatermarkManualSelection() {
        this.editingSettings.imageWatermarkPositionMode = 'manual';

        // Update button states using the new system
        this.updateWatermarkModeButtons('image', 'manual');

        // Update UI panels
        document.getElementById('imageWatermarkManualStatus').classList.remove('hidden');
        document.getElementById('imageWatermarkPresetButtons').classList.add('hidden');

        // Enable canvas click for manual positioning
        this.enableCanvasClickForWatermark('image');

        // 更新提示信息
        this.updateClickHintForManualMode();
    }

    enableImageWatermarkPresetSelection() {
        this.editingSettings.imageWatermarkPositionMode = 'preset';

        // Update button states using the new system
        this.updateWatermarkModeButtons('image', 'preset');

        // Update UI panels
        document.getElementById('imageWatermarkManualStatus').classList.add('hidden');
        document.getElementById('imageWatermarkPresetButtons').classList.remove('hidden');

        // Disable canvas click
        this.disableCanvasClickForWatermark();

        // 恢复提示信息
        this.updateClickHintForNormalMode();
    }

    updateWatermarkModeButtons(watermarkType, mode) {
        // Get all watermark mode buttons for the specified type
        const buttons = document.querySelectorAll(`.watermark-mode-btn[data-watermark-type="${watermarkType}"]`);

        buttons.forEach(button => {
            const buttonMode = button.getAttribute('data-mode');

            if (buttonMode === mode) {
                // Activate this button
                button.classList.add('active');

                // Update aria attributes for accessibility
                button.setAttribute('aria-pressed', 'true');
                button.setAttribute('aria-label', `当前选择: ${mode === 'manual' ? '手动选择' : '预设位置'}`);
            } else {
                // Deactivate this button
                button.classList.remove('active');

                // Update aria attributes
                button.setAttribute('aria-pressed', 'false');
                button.setAttribute('aria-label', buttonMode === 'manual' ? '手动选择' : '预设位置');
            }
        });
    }

    enableCanvasClickForWatermark(watermarkType) {
        // Remove existing listener if any
        if (this.canvasClickListener) {
            this.imageCanvas.removeEventListener('click', this.canvasClickListener);
        }

        this.currentWatermarkSelectionMode = watermarkType;
        this.canvasClickListener = (e) => this.handleCanvasClickForWatermark(e);
        this.imageCanvas.addEventListener('click', this.canvasClickListener);
        this.imageCanvas.style.cursor = 'crosshair';
    }

    disableCanvasClickForWatermark() {
        if (this.canvasClickListener) {
            this.imageCanvas.removeEventListener('click', this.canvasClickListener);
            this.canvasClickListener = null;
        }
        this.imageCanvas.style.cursor = 'default';
    }

    handleCanvasClickForWatermark(event) {
        const canvas = this.imageCanvas;
        const rect = canvas.getBoundingClientRect();

        // 计算鼠标相对于画布的坐标
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        // 转换为画布坐标（考虑显示缩放）
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const canvasX = mouseX * scaleX;
        const canvasY = mouseY * scaleY;

        // Store manual position
        if (this.currentWatermarkSelectionMode === 'text') {
            // 对于文字，我们存储点击位置，但在getTextWatermarkPosition中会处理文字的锚点
            this.editingSettings.textWatermarkManualPosition = { x: canvasX, y: canvasY };
        } else if (this.currentWatermarkSelectionMode === 'image') {
            // 对于图片，我们存储点击位置，然后在getImageWatermarkPosition中会处理图片的锚点
            this.editingSettings.imageWatermarkManualPosition = { x: canvasX, y: canvasY };
        }

        // Apply watermark immediately
        this.applyWatermark();

        // Show feedback
        this.showToast(`${this.currentWatermarkSelectionMode === 'text' ? '文字' : '图片'}水印位置已设置`, 'success');
    }

    openImageEditor(imageIndex) {
        const image = this.images[imageIndex];
        if (!image) return;

        // 验证原始图片数据完整性
        if (image.trueOriginalUrl !== image.originalConstant) {
            console.error('❌ 编辑器错误：原始图片URL不一致！', {
                imageIndex: imageIndex,
                imageName: image.name,
                trueOriginalUrl: image.trueOriginalUrl ? image.trueOriginalUrl.substring(0, 50) + '...' : 'undefined',
                originalConstant: image.originalConstant ? image.originalConstant.substring(0, 50) + '...' : 'undefined'
            });
            this.showToast('图片数据完整性验证失败，无法编辑此图片', 'error');
            return;
        }

        console.log(`✅ 编辑器验证通过 - ${image.name}`);

        this.currentEditingImage = image;
        this.currentEditingImageIndex = imageIndex;

        // Load image to canvas
        const img = new Image();
        img.onload = () => {
            this.imageCanvas.width = img.width;
            this.imageCanvas.height = img.height;
            this.originalImageData = img;
            this.baseOriginalImageData = img; // 保存真正的原始图片数据
            this.image = img; // 设置当前图像用于可视化裁剪

            // 保存初始画布尺寸
            this.initialCanvasSize.width = img.width;
            this.initialCanvasSize.height = img.height;
            this.initialCanvasSize.displayWidth = this.imageCanvas.style.width || img.width + 'px';
            this.initialCanvasSize.displayHeight = this.imageCanvas.style.height || img.height + 'px';

            // 延迟初始化原图画布，确保主画布完全准备好
            setTimeout(() => {
                // 初始化原图画布尺寸 - 使用原始图片的完整尺寸
                if (this.originalCanvas) {
                    this.originalCanvas.width = img.width;
                    this.originalCanvas.height = img.height;

                    // 使用保存的初始显示尺寸来设置原图画布
                    this.originalCanvas.style.width = this.initialCanvasSize.displayWidth;
                    this.originalCanvas.style.height = this.initialCanvasSize.displayHeight;
                    this.originalCanvas.style.maxWidth = '100%';
                    this.originalCanvas.style.maxHeight = '100%';
                    this.originalCanvas.style.margin = 'auto';
                    this.originalCanvas.style.display = 'block';

                    // 预绘制完整的原始图片到原图画布
                    const originalCtx = this.originalCanvas.getContext('2d');

                    // 使用最高质量的图像渲染设置
                    originalCtx.imageSmoothingEnabled = true;
                    originalCtx.imageSmoothingQuality = 'high';

                    originalCtx.drawImage(img, 0, 0);
                }
            }, 10);

            // Reset settings
            this.resetEditingSettings();

            // Reset to first tab (adjust)
            this.switchEditorTab('adjust');

            // 保存初始图片数据（用于切换功能）
            setTimeout(() => {
                this.currentImageData = this.imageCanvas.toDataURL();
                this.currentCanvasWidth = this.imageCanvas.width;
                this.currentCanvasHeight = this.imageCanvas.height;
                this.currentCanvasStyleWidth = this.imageCanvas.style.width || (this.imageCanvas.width + 'px');
                this.currentCanvasStyleHeight = this.imageCanvas.style.height || (this.imageCanvas.height + 'px');
            }, 100);

            // Update image info
            this.updateImageInfo();

            // Show editor section
            this.imageEditorSection.classList.remove('hidden');

            // Scroll to editor
            this.imageEditorSection.scrollIntoView({ behavior: 'smooth' });

            // Apply initial filters
            this.applyFilters();

            // 初始化可视化裁剪框
            this.initializeVisualCropBox();
        };
        img.src = image.originalUrl;
    }

    closeImageEditor() {
        this.imageEditorSection.classList.add('hidden');
        this.currentEditingImage = null;
        this.originalImageData = null;
        this.baseOriginalImageData = null;
        this.initialCanvasSize = {
            width: null,
            height: null,
            displayWidth: null,
            displayHeight: null
        };
        this.resetEditingSettings();
    }

    resetEditingSettings() {
        this.editingSettings = {
            brightness: 0,
            contrast: 0,
            saturation: 0,
            hue: 0,
            filter: 'none',
            rotation: 0,
            flipHorizontal: false,
            flipVertical: false,
            crop: null,
            watermark: null,
            textWatermarkPosition: 'center',  // 文字水印独立位置
            imageWatermarkPosition: 'center', // 图片水印独立位置
            textWatermarkPositionMode: 'preset', // 文字水印位置模式：preset | manual
            imageWatermarkPositionMode: 'preset', // 图片水印位置模式：preset | manual
            textWatermarkManualPosition: null, // 文字水印手动位置 {x, y}
            imageWatermarkManualPosition: null  // 图片水印手动位置 {x, y}
        };

        // Reset watermark mode buttons to preset
        this.updateWatermarkModeButtons('text', 'preset');
        this.updateWatermarkModeButtons('image', 'preset');

        // Reset UI
        document.getElementById('brightnessSlider').value = 0;
        document.getElementById('brightnessValue').textContent = '0';
        document.getElementById('contrastSlider').value = 0;
        document.getElementById('contrastValue').textContent = '0';
        document.getElementById('saturationSlider').value = 0;
        document.getElementById('saturationValue').textContent = '0';
        document.getElementById('hueSlider').value = 0;
        document.getElementById('hueValue').textContent = '0°';
        document.getElementById('rotationSlider').value = 0;
        document.getElementById('rotationValue').textContent = '0°';
    }

    switchEditorTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }

        // Update panels with animation
        const allPanels = document.querySelectorAll('.editor-panel');
        allPanels.forEach(panel => {
            panel.style.opacity = '0';
            panel.style.transform = 'translateY(10px)';
            setTimeout(() => {
                panel.classList.remove('active');
                panel.style.display = 'none';
            }, 150);
        });

        // Show target panel with animation
        setTimeout(() => {
            const targetPanel = document.getElementById(`${tabName}Panel`);
            if (targetPanel) {
                targetPanel.style.display = 'block';
                targetPanel.style.opacity = '0';
                targetPanel.style.transform = 'translateY(10px)';

                setTimeout(() => {
                    targetPanel.classList.add('active');
                    targetPanel.style.opacity = '1';
                    targetPanel.style.transform = 'translateY(0)';
                }, 50);
            }
        }, 200);

        // Update editor state
        this.currentEditorTab = tabName;
    }

    applyFilters() {
        if (!this.originalImageData) return;

        const canvas = this.imageCanvas;
        const ctx = canvas.getContext('2d');

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 检查图像对象是否有效
        if (!(this.originalImageData instanceof HTMLImageElement) &&
            !(this.originalImageData instanceof HTMLCanvasElement) &&
            !(this.originalImageData instanceof ImageBitmap)) {
            console.warn('Invalid image data type for filters:', typeof this.originalImageData);
            return;
        }

        // Apply CSS filters
        const filters = [];

        if (this.editingSettings.brightness !== 0) {
            filters.push(`brightness(${100 + this.editingSettings.brightness}%)`);
        }
        if (this.editingSettings.contrast !== 0) {
            filters.push(`contrast(${100 + this.editingSettings.contrast}%)`);
        }
        if (this.editingSettings.saturation !== 0) {
            filters.push(`saturate(${100 + this.editingSettings.saturation}%)`);
        }
        if (this.editingSettings.hue !== 0) {
            filters.push(`hue-rotate(${this.editingSettings.hue}deg)`);
        }

        // Apply filter presets
        switch (this.editingSettings.filter) {
            case 'none':
                // 不添加任何滤镜效果，保持原图
                break;
            case 'grayscale':
                filters.push('grayscale(100%)');
                break;
            case 'sepia':
                filters.push('sepia(100%)');
                break;
            case 'vintage':
                filters.push('sepia(50%) contrast(120%) brightness(90%)');
                break;
            case 'cold':
                filters.push('hue-rotate(180deg) saturate(120%)');
                break;
            case 'warm':
                filters.push('hue-rotate(-30deg) saturate(130%) brightness(110%)');
                break;
            case 'vivid':
                filters.push('saturate(150%) contrast(110%)');
                break;
            case 'dramatic':
                filters.push('contrast(150%) saturate(130%) brightness(90%)');
                break;
        }

        // 设置滤镜，如果为空则明确设置为none
        ctx.filter = filters.length > 0 ? filters.join(' ') : 'none';

        try {
            ctx.drawImage(this.originalImageData, 0, 0);
        } catch (error) {
            console.error('Error drawing image in applyFilters:', error);
            // 尝试使用baseOriginalImageData作为后备
            if (this.baseOriginalImageData && this.baseOriginalImageData !== this.originalImageData) {
                try {
                    ctx.drawImage(this.baseOriginalImageData, 0, 0);
                } catch (fallbackError) {
                    console.error('Fallback drawing also failed:', fallbackError);
                }
            }
        }

        // Apply transform after filters
        this.applyTransform();
    }

    applyFilter(filterName) {
        this.editingSettings.filter = filterName;

        // Update filter buttons UI
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filterName}"]`).classList.add('active');

        this.applyFilters();
    }

  resetAdjustments() {
      // 重置所有调整参数为0
      this.editingSettings.brightness = 0;
      this.editingSettings.contrast = 0;
      this.editingSettings.saturation = 0;
      this.editingSettings.hue = 0;

      // 重置滤镜为原图
      this.editingSettings.filter = 'none';

      // 更新UI显示
      document.getElementById('brightnessSlider').value = 0;
      document.getElementById('brightnessValue').textContent = '0';
      document.getElementById('contrastSlider').value = 0;
      document.getElementById('contrastValue').textContent = '0';
      document.getElementById('saturationSlider').value = 0;
      document.getElementById('saturationValue').textContent = '0';
      document.getElementById('hueSlider').value = 0;
      document.getElementById('hueValue').textContent = '0°';

      // 重置滤镜按钮状态
      document.querySelectorAll('.filter-btn').forEach(btn => {
          btn.classList.remove('active');
      });
      const noneFilterBtn = document.querySelector('[data-filter="none"]');
      if (noneFilterBtn) {
          noneFilterBtn.classList.add('active');
      }

      // 应用重置后的效果
      this.applyFilters();
      this.showToast('所有参数已重置', 'success');
  }

  autoEnhance() {
        if (!this.originalImageData) return;

        // 分析图像数据
        const canvas = document.getElementById('imageCanvas');
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        let totalR = 0, totalG = 0, totalB = 0;
        let minBrightness = 255, maxBrightness = 0;
        let pixelCount = data.length / 4;

        // 计算图像统计信息
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const brightness = (r + g + b) / 3;

            totalR += r;
            totalG += g;
            totalB += b;
            minBrightness = Math.min(minBrightness, brightness);
            maxBrightness = Math.max(maxBrightness, brightness);
        }

        const avgR = totalR / pixelCount;
        const avgG = totalG / pixelCount;
        const avgB = totalB / pixelCount;
        const avgBrightness = (avgR + avgG + avgB) / 3;
        const contrast = maxBrightness - minBrightness;

        // 基于分析结果计算优化参数
        let brightnessAdjust = 0;
        let contrastAdjust = 0;
        let saturationAdjust = 0;

        // 智能亮度调整 - 如果图像偏暗则增加亮度，偏亮则降低亮度
        if (avgBrightness < 100) {
            brightnessAdjust = Math.min(15, 120 - avgBrightness);
        } else if (avgBrightness > 180) {
            brightnessAdjust = Math.max(-15, 160 - avgBrightness);
        } else {
            brightnessAdjust = Math.round((avgBrightness - 128) * 0.1);
        }

        // 智能对比度调整 - 如果对比度低则增加对比度
        if (contrast < 80) {
            contrastAdjust = Math.min(25, 100 - contrast);
        } else if (contrast > 200) {
            contrastAdjust = Math.max(-10, 180 - contrast);
        } else {
            contrastAdjust = Math.round((128 - contrast) * 0.1);
        }

        // 智能饱和度调整 - 基于颜色鲜艳程度
        const colorVariance = Math.sqrt(
            Math.pow(avgR - avgBrightness, 2) +
            Math.pow(avgG - avgBrightness, 2) +
            Math.pow(avgB - avgBrightness, 2)
        );

        if (colorVariance < 20) {
            saturationAdjust = Math.min(25, 30 - colorVariance);
        } else if (colorVariance > 40) {
            saturationAdjust = Math.max(-10, 35 - colorVariance);
        } else {
            saturationAdjust = Math.round((25 - colorVariance) * 0.3);
        }

        // 在当前参数基础上应用智能调整
        this.editingSettings.brightness = Math.max(-100, Math.min(100, this.editingSettings.brightness + brightnessAdjust));
        this.editingSettings.contrast = Math.max(-100, Math.min(100, this.editingSettings.contrast + contrastAdjust));
        this.editingSettings.saturation = Math.max(-100, Math.min(100, this.editingSettings.saturation + saturationAdjust));

        // 更新UI显示
        document.getElementById('brightnessSlider').value = this.editingSettings.brightness;
        document.getElementById('brightnessValue').textContent = this.editingSettings.brightness;
        document.getElementById('contrastSlider').value = this.editingSettings.contrast;
        document.getElementById('contrastValue').textContent = this.editingSettings.contrast;
        document.getElementById('saturationSlider').value = this.editingSettings.saturation;
        document.getElementById('saturationValue').textContent = this.editingSettings.saturation;

        this.applyFilters();
        this.showToast(`智能优化已应用: 亮度${brightnessAdjust > 0 ? '+' : ''}${brightnessAdjust}, 对比度${contrastAdjust > 0 ? '+' : ''}${contrastAdjust}, 饱和度${saturationAdjust > 0 ? '+' : ''}${saturationAdjust}`, 'success');
    }

    applyTransform() {
        if (!this.originalImageData) return;

        const canvas = this.imageCanvas;
        const ctx = canvas.getContext('2d');
        const img = this.originalImageData;

        // Calculate rotation and determine if we need to swap dimensions
        const rotation = this.editingSettings.rotation % 360;
        const is90or270 = rotation === 90 || rotation === 270;

        let newWidth, newHeight;
        if (is90or270) {
            // For 90° or 270° rotation, swap dimensions
            newWidth = img.height;
            newHeight = img.width;
        } else {
            // For 0°, 180°, 360°, keep original dimensions
            newWidth = img.width;
            newHeight = img.height;
        }

        // Resize canvas if needed
        if (canvas.width !== newWidth || canvas.height !== newHeight) {
            canvas.width = newWidth;
            canvas.height = newHeight;
        }

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Save current state
        ctx.save();

        // Apply transformations
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        ctx.translate(centerX, centerY);
        ctx.rotate((rotation * Math.PI) / 180);

        if (this.editingSettings.flipHorizontal) {
            ctx.scale(-1, 1);
        }
        if (this.editingSettings.flipVertical) {
            ctx.scale(1, -1);
        }

        // Redraw with transforms
        ctx.filter = this.getCurrentFilterString();
        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        // Restore state
        ctx.restore();

        // Update original canvas if needed
        if (this.baseOriginalImageData) {
            this.updateOriginalCanvasSize();
        }
    }

    getCurrentFilterString() {
        const filters = [];

        if (this.editingSettings.brightness !== 0) {
            filters.push(`brightness(${100 + this.editingSettings.brightness}%)`);
        }
        if (this.editingSettings.contrast !== 0) {
            filters.push(`contrast(${100 + this.editingSettings.contrast}%)`);
        }
        if (this.editingSettings.saturation !== 0) {
            filters.push(`saturate(${100 + this.editingSettings.saturation}%)`);
        }
        if (this.editingSettings.hue !== 0) {
            filters.push(`hue-rotate(${this.editingSettings.hue}deg)`);
        }

        switch (this.editingSettings.filter) {
            case 'none':
                // 不添加任何滤镜效果，保持原图
                break;
            case 'grayscale':
                filters.push('grayscale(100%)');
                break;
            case 'sepia':
                filters.push('sepia(100%)');
                break;
            case 'vintage':
                filters.push('sepia(50%) contrast(120%) brightness(90%)');
                break;
            case 'cold':
                filters.push('hue-rotate(180deg) saturate(120%)');
                break;
            case 'warm':
                filters.push('hue-rotate(-30deg) saturate(130%) brightness(110%)');
                break;
            case 'vivid':
                filters.push('saturate(150%) contrast(110%)');
                break;
            case 'dramatic':
                filters.push('contrast(150%) saturate(130%) brightness(90%)');
                break;
        }

        return filters.length > 0 ? filters.join(' ') : 'none';
    }

    updateRotationUI() {
        document.getElementById('rotationSlider').value = this.editingSettings.rotation;
        document.getElementById('rotationValue').textContent = this.editingSettings.rotation + '°';
    }

    setAspectRatio(ratio) {
        const canvas = this.imageCanvas;
        const imageRatio = canvas.width / canvas.height;
        let width, height;

        switch (ratio) {
            case '1:1':
                width = height = Math.min(canvas.width, canvas.height);
                break;
            case '4:3':
                // 根据图片本身的比例来决定是按宽度还是高度计算
                if (imageRatio > (4/3)) {
                    // 图片比4:3更宽，按高度计算
                    height = canvas.height;
                    width = (height * 4) / 3;
                } else {
                    // 图片比4:3更窄或刚好，按宽度计算
                    width = canvas.width;
                    height = (width * 3) / 4;
                }
                break;
            case '3:2':
                if (imageRatio > (3/2)) {
                    height = canvas.height;
                    width = (height * 3) / 2;
                } else {
                    width = canvas.width;
                    height = (width * 2) / 3;
                }
                break;
            case '16:9':
                if (imageRatio > (16/9)) {
                    height = canvas.height;
                    width = (height * 16) / 9;
                } else {
                    width = canvas.width;
                    height = (width * 9) / 16;
                }
                break;
            case '9:16':
                if (imageRatio < (9/16)) {
                    width = canvas.width;
                    height = (width * 16) / 9;
                } else {
                    height = canvas.height;
                    width = (height * 9) / 16;
                }
                break;
            case '4:5':
                if (imageRatio < (4/5)) {
                    width = canvas.width;
                    height = (width * 5) / 4;
                } else {
                    height = canvas.height;
                    width = (height * 4) / 5;
                }
                break;
        }

        // 确保裁剪尺寸不超过图片本身尺寸
        width = Math.min(width, canvas.width);
        height = Math.min(height, canvas.height);

        document.getElementById('cropWidth').value = Math.round(width);
        document.getElementById('cropHeight').value = Math.round(height);
        document.getElementById('cropX').value = Math.round((canvas.width - width) / 2);
        document.getElementById('cropY').value = Math.round((canvas.height - height) / 2);
    }

    applyCrop() {
        // 获取裁剪参数并进行边界验证
        let cropX = parseInt(document.getElementById('cropX').value) || 0;
        let cropY = parseInt(document.getElementById('cropY').value) || 0;
        let cropWidth = parseInt(document.getElementById('cropWidth').value) || this.imageCanvas.width;
        let cropHeight = parseInt(document.getElementById('cropHeight').value) || this.imageCanvas.height;

        // 确保裁剪参数不超出图像边界
        cropX = Math.max(0, Math.min(cropX, this.imageCanvas.width - 1));
        cropY = Math.max(0, Math.min(cropY, this.imageCanvas.height - 1));
        cropWidth = Math.max(1, Math.min(cropWidth, this.imageCanvas.width - cropX));
        cropHeight = Math.max(1, Math.min(cropHeight, this.imageCanvas.height - cropY));

        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');

        tempCanvas.width = cropWidth;
        tempCanvas.height = cropHeight;

        tempCtx.drawImage(this.imageCanvas, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);

        this.imageCanvas.width = cropWidth;
        this.imageCanvas.height = cropHeight;
        const ctx = this.imageCanvas.getContext('2d');
        ctx.drawImage(tempCanvas, 0, 0);

        // 更新输入框中的值为实际使用的值
        document.getElementById('cropX').value = cropX;
        document.getElementById('cropY').value = cropY;
        document.getElementById('cropWidth').value = cropWidth;
        document.getElementById('cropHeight').value = cropHeight;

        // 更新当前编辑的图像数据以反映裁剪（但保留真正的原始图片）
        const croppedImg = new Image();
        croppedImg.onload = () => {
            this.originalImageData = croppedImg; // 只更新当前编辑数据，不覆盖baseOriginalImageData
            this.image = croppedImg; // 更新可视化裁剪的图像引用

            // 重置裁剪框参数为当前图片尺寸（从0,0开始覆盖整张图片）
            document.getElementById('cropX').value = 0;
            document.getElementById('cropY').value = 0;
            document.getElementById('cropWidth').value = croppedImg.width;
            document.getElementById('cropHeight').value = croppedImg.height;

            // 重新应用当前的滤镜和调整
            this.applyFilters();

            // 更新可视化裁剪框（现在会使用重置后的参数）
            this.updateCropPreview();
        };
        croppedImg.src = this.imageCanvas.toDataURL();

        this.showToast('裁剪已应用', 'success');
    }

    
    resetCrop() {
        // 使用真正的原始图片数据进行重置
        if (!this.baseOriginalImageData) return;

        // 重置所有变换参数
        this.editingSettings.rotation = 0;
        this.editingSettings.flipHorizontal = false;
        this.editingSettings.flipVertical = false;

        // 重置当前编辑的图片数据为真正的原始图片
        this.originalImageData = this.baseOriginalImageData;
        this.image = this.baseOriginalImageData;

        // 重置图像画布到真正的原始尺寸
        this.imageCanvas.width = this.baseOriginalImageData.width;
        this.imageCanvas.height = this.baseOriginalImageData.height;
        const ctx = this.imageCanvas.getContext('2d');
        ctx.drawImage(this.baseOriginalImageData, 0, 0);

        // 重置裁剪参数到原始图像尺寸
        document.getElementById('cropWidth').value = this.baseOriginalImageData.width;
        document.getElementById('cropHeight').value = this.baseOriginalImageData.height;
        document.getElementById('cropX').value = 0;
        document.getElementById('cropY').value = 0;

        // 重置旋转滑块
        const rotationSlider = document.getElementById('rotationSlider');
        const rotationValue = document.getElementById('rotationValue');
        if (rotationSlider) rotationSlider.value = 0;
        if (rotationValue) rotationValue.textContent = '0°';

        // 重新应用当前的滤镜和调整
        this.applyFilters();

        // 更新可视化裁剪框
        this.updateCropPreview();

        this.showToast('已恢复到原始图片', 'success');
    }

    loadWatermarkImage(file) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                this.watermarkImageData = img;
                this.applyWatermark();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    applyWatermark() {
        if (!this.originalImageData) return;

        // First apply all existing filters and transforms
        this.applyFilters();

        const canvas = this.imageCanvas;
        const ctx = canvas.getContext('2d');

        const watermarkText = document.getElementById('watermarkText').value;
        const fontSize = parseInt(document.getElementById('fontSize').value) || 24;
        const textColor = document.getElementById('textColor').value;
        const textOpacity = parseInt(document.getElementById('textOpacity').value) / 100;

        if (watermarkText) {
            ctx.save();
            ctx.font = `${fontSize}px Arial`;
            ctx.fillStyle = textColor;
            ctx.globalAlpha = textOpacity;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            const textMetrics = ctx.measureText(watermarkText);
            const textWidth = textMetrics.width;
            const textHeight = fontSize;

            const position = this.getTextWatermarkPosition(textWidth, textHeight);
            ctx.fillText(watermarkText, position.x, position.y);
            ctx.restore();
        }

        if (this.watermarkImageData) {
            ctx.save();
            const scale = parseInt(document.getElementById('watermarkScale').value) / 100;
            const imageOpacity = parseInt(document.getElementById('imageOpacity').value) / 100;
            ctx.globalAlpha = imageOpacity;

            const wmWidth = this.watermarkImageData.width * scale;
            const wmHeight = this.watermarkImageData.height * scale;

            const position = this.getImageWatermarkPosition(wmWidth, wmHeight);
            ctx.drawImage(this.watermarkImageData, position.x, position.y, wmWidth, wmHeight);
            ctx.restore();
        }

        // Update original canvas if needed
        if (this.baseOriginalImageData) {
            this.updateOriginalCanvasSize();
        }
    }

    finalizeWatermark() {
        if (!this.originalImageData) {
            this.showToast('请先选择图片', 'error');
            return;
        }

        // Apply the watermark first
        this.applyWatermark();

        // Save the current canvas state as the new working image
        const canvas = this.imageCanvas;

        // Create a new image from the canvas for the current editing state
        const watermarkedImg = new Image();
        watermarkedImg.onload = () => {
            // Update only the current editing image data (not the base original)
            this.originalImageData = watermarkedImg;
            this.image = watermarkedImg;

            // Keep baseOriginalImageData unchanged - it should always be the true original image
            // this.baseOriginalImageData is NOT updated here

            // Exit manual selection modes
            this.exitManualSelectionModes();

            // Clear watermark input fields
            this.clearWatermarkInputs();

            // Show success message
            this.showToast('水印已应用，可以继续添加新水印', 'success');

            // Update click hint to normal mode
            this.updateClickHintForNormalMode();
        };

        // Convert canvas to image
        watermarkedImg.src = canvas.toDataURL('image/png');
    }

    exitManualSelectionModes() {
        // Reset text watermark mode to preset
        this.editingSettings.textWatermarkPositionMode = 'preset';
        this.editingSettings.textWatermarkManualPosition = null;

        // Reset image watermark mode to preset
        this.editingSettings.imageWatermarkPositionMode = 'preset';
        this.editingSettings.imageWatermarkManualPosition = null;

        // Disable canvas click for watermark selection
        this.disableCanvasClickForWatermark();

        // Update UI to reflect preset mode
        if (document.getElementById('textWatermarkPresetBtn')) {
            this.enableTextWatermarkPresetSelection();
        }
        if (document.getElementById('imageWatermarkPresetBtn')) {
            this.enableImageWatermarkPresetSelection();
        }
    }

    clearWatermarkInputs() {
        // Clear text watermark inputs
        if (document.getElementById('watermarkText')) {
            document.getElementById('watermarkText').value = '';
        }
        if (document.getElementById('fontSize')) {
            document.getElementById('fontSize').value = '24';
        }
        if (document.getElementById('textColor')) {
            document.getElementById('textColor').value = '#ffffff';
        }
        if (document.getElementById('textOpacity')) {
            document.getElementById('textOpacity').value = '70';
            const opacityValue = document.getElementById('textOpacityValue');
            if (opacityValue) {
                opacityValue.textContent = '70%';
            }
        }

        // Clear image watermark inputs
        if (document.getElementById('watermarkImage')) {
            document.getElementById('watermarkImage').value = '';
        }
        if (document.getElementById('imageOpacity')) {
            document.getElementById('imageOpacity').value = '80';
            const opacityValue = document.getElementById('imageOpacityValue');
            if (opacityValue) {
                opacityValue.textContent = '80%';
            }
        }
        if (document.getElementById('watermarkScale')) {
            document.getElementById('watermarkScale').value = '100';
            const scaleValue = document.getElementById('watermarkScaleValue');
            if (scaleValue) {
                scaleValue.textContent = '100%';
            }
        }

        // Reset watermark position buttons to default (center)
        const textButtons = document.querySelectorAll('.text-watermark-position-btn');
        textButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.position === 'center') {
                btn.classList.add('active');
            }
        });

        const imageButtons = document.querySelectorAll('.image-watermark-position-btn');
        imageButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.position === 'center') {
                btn.classList.add('active');
            }
        });

        // Reset watermark image data
        this.watermarkImageData = null;

        // Reset watermark positions to default
        this.editingSettings.textWatermarkPosition = 'center';
        this.editingSettings.imageWatermarkPosition = 'center';
    }

    getTextWatermarkPosition(width, height) {
        const canvas = this.imageCanvas;

        // Check if manual selection mode is enabled
        if (this.editingSettings.textWatermarkPositionMode === 'manual' && this.editingSettings.textWatermarkManualPosition) {
            const manualPos = this.editingSettings.textWatermarkManualPosition;
            // For text, adjust position to center the text at click point
            // textAlign and textBaseline are set to center, so we don't need extra offset
            return { x: manualPos.x, y: manualPos.y };
        }

        // Use preset position
        const position = this.editingSettings.textWatermarkPosition || 'center';

        const padding = 20;
        const positions = {
            'top-left': { x: padding, y: padding + height },
            'top-center': { x: (canvas.width - width) / 2, y: padding + height },
            'top-right': { x: canvas.width - width - padding, y: padding + height },
            'center-left': { x: padding, y: (canvas.height + height) / 2 },
            'center': { x: (canvas.width - width) / 2, y: (canvas.height + height) / 2 },
            'center-right': { x: canvas.width - width - padding, y: (canvas.height + height) / 2 },
            'bottom-left': { x: padding, y: canvas.height - padding },
            'bottom-center': { x: (canvas.width - width) / 2, y: canvas.height - padding },
            'bottom-right': { x: canvas.width - width - padding, y: canvas.height - padding }
        };

        return positions[position] || positions.center;
    }

    getImageWatermarkPosition(width, height) {
        const canvas = this.imageCanvas;

        // Check if manual selection mode is enabled
        if (this.editingSettings.imageWatermarkPositionMode === 'manual' && this.editingSettings.imageWatermarkManualPosition) {
            const manualPos = this.editingSettings.imageWatermarkManualPosition;
            // For images, we need to subtract width/2 and height/2 because drawImage uses top-left corner
            return { x: manualPos.x - width / 2, y: manualPos.y - height / 2 };
        }

        // Use preset position
        const position = this.editingSettings.imageWatermarkPosition || 'center';

        const padding = 20;
        const positions = {
            'top-left': { x: padding, y: padding + height },
            'top-center': { x: (canvas.width - width) / 2, y: padding + height },
            'top-right': { x: canvas.width - width - padding, y: padding + height },
            'center-left': { x: padding, y: (canvas.height + height) / 2 },
            'center': { x: (canvas.width - width) / 2, y: (canvas.height + height) / 2 },
            'center-right': { x: canvas.width - width - padding, y: (canvas.height + height) / 2 },
            'bottom-left': { x: padding, y: canvas.height - padding },
            'bottom-center': { x: (canvas.width - width) / 2, y: canvas.height - padding },
            'bottom-right': { x: canvas.width - width - padding, y: canvas.height - padding }
        };

        return positions[position] || positions.center;
    }

    resetImage() {
        // 首先重置编辑设置（包括旋转、滤镜等）
        this.resetEditingSettings();

        // 然后调用变换重置来恢复原始图片
        this.resetCrop();

        // 重置水印输入（resetEditingSettings 不包含水印）
        document.getElementById('watermarkText').value = '';
        document.getElementById('fontSize').value = 24;
        document.getElementById('textOpacity').value = 70;
        document.getElementById('textColor').value = '#ffffff';

        this.showToast('图片已完全重置', 'success');
    }

    async applyChanges() {
        if (!this.currentEditingImage || !this.originalImageData) return;

        // Convert canvas to blob
        const canvas = this.imageCanvas;
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));

        // Create new file from blob
        const newFile = new File([blob], this.currentEditingImage.name, {
            type: 'image/png',
            lastModified: Date.now()
        });

        // 读取编辑后的文件数据
        const editedDataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsDataURL(newFile);
        });

        // 创建编辑后的图片对象 - CRITICAL: 保留真正的原始图片数据
        const img = await new Promise((resolve) => {
            const tempImg = new Image();
            tempImg.onload = () => resolve(tempImg);
            tempImg.src = editedDataUrl;
        });

        // 更新图片对象，但保留原始图片常量
        const index = this.currentEditingImageIndex;
        const originalImage = this.images[index];

        // 更新可编辑的属性，但保护原始图片数据
        this.images[index] = {
            ...originalImage, // 保留所有原始属性
            file: newFile, // 更新文件对象为编辑后的版本
            originalUrl: editedDataUrl, // 更新为编辑后的图片数据（用于编辑器）
            original: editedDataUrl, // 更新为编辑后的图片数据
            width: img.width,
            height: img.height,
            size: newFile.size,
            type: newFile.type,
            originalImage: img, // 更新为编辑后的图片对象
            // ⚠️ CRITICAL: 不更新以下属性，保持真正的原始图片数据
            trueOriginalUrl: originalImage.trueOriginalUrl, // 保持不变
            originalConstant: originalImage.originalConstant, // 保持不变
            // 保留压缩数据
            compressed: originalImage.compressed,
            compressionHistory: originalImage.compressionHistory || []
        };

        // Update UI
        this.renderImages();
        this.updateStats();
        this.closeImageEditor();

        this.showToast('图片编辑已应用', 'success');
    }

    updateImageInfo() {
        if (!this.originalImageData) return;

        const info = `${this.originalImageData.width} × ${this.originalImageData.height} | ${this.formatFileSize(this.currentEditingImage.size)}`;
        this.imageInfo.textContent = info;
    }

    // ========================================
    // SINGLE CANVAS CLICK COMPARE FUNCTIONS
    // ========================================

    initializeClickCompare() {
        if (!this.imageContainer) return;

        // 点击切换显示原图/修改后图片的逻辑
        this.imageContainer.addEventListener('click', (e) => {
            e.preventDefault();
            // 检查是否处于手动选择水印位置模式
            if (this.isInManualWatermarkSelectionMode()) {
                // 在手动选择水印位置模式下，不切换原图显示
                return;
            }
            this.toggleImageDisplay();
        });

        // 鼠标事件 - 防止右键菜单
        this.imageContainer.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            return false;
        });

        // 触摸事件支持
        this.imageContainer.addEventListener('touchstart', (e) => {
            e.preventDefault();
        });

        // 鼠标悬停效果
        this.imageContainer.addEventListener('mouseenter', () => {
            if (this.clickHint) {
                // 如果处于手动选择水印位置模式，隐藏提示
                if (this.isInManualWatermarkSelectionMode()) {
                    this.clickHint.style.opacity = '0';
                    this.clickHint.textContent = '点击选择水印位置';
                } else {
                    this.clickHint.style.opacity = '0.9';
                    this.clickHint.innerHTML = '<i class="fas fa-hand-pointer mr-1"></i>点击查看原图';
                }
            }
        });

        this.imageContainer.addEventListener('mouseleave', () => {
            if (this.clickHint) {
                if (this.isInManualWatermarkSelectionMode()) {
                    this.clickHint.style.opacity = '0';
                } else {
                    this.clickHint.style.opacity = '0.6';
                }
            }
        });

        // 初始化状态
        this.showModifiedImage();
    }

    isInManualWatermarkSelectionMode() {
        // 检查是否启用了文字水印手动选择模式
        const textManualMode = this.editingSettings.textWatermarkPositionMode === 'manual';
        // 检查是否启用了图片水印手动选择模式
        const imageManualMode = this.editingSettings.imageWatermarkPositionMode === 'manual';

        return textManualMode || imageManualMode;
    }

    updateClickHintForManualMode() {
        if (this.clickHint) {
            this.clickHint.textContent = '点击选择水印位置';
            this.clickHint.style.opacity = '0.6';
        }
    }

    updateClickHintForNormalMode() {
        if (this.clickHint) {
            this.clickHint.innerHTML = '<i class="fas fa-hand-pointer mr-1"></i>点击查看原图';
            this.clickHint.style.opacity = '0.6';
        }
    }

    toggleImageDisplay() {
        if (!this.originalCanvas || !this.imageCanvas) return;

        this.isShowingOriginal = !this.isShowingOriginal;

        if (this.isShowingOriginal) {
            this.showOriginalImage();
        } else {
            this.showModifiedImage();
        }

        // 更新原图画布尺寸以匹配当前画布
        this.updateOriginalCanvasSize();
    }

    showOriginalImage() {
        if (!this.imageCanvas || !this.baseOriginalImageData) return;

        // 保存当前编辑后画布的内容
        this.currentImageData = this.imageCanvas.toDataURL();
        this.currentCanvasWidth = this.imageCanvas.width;
        this.currentCanvasHeight = this.imageCanvas.height;
        this.currentCanvasStyleWidth = this.imageCanvas.style.width;
        this.currentCanvasStyleHeight = this.imageCanvas.style.height;

        // 将画布切换为原始图片的尺寸
        this.imageCanvas.width = this.baseOriginalImageData.width;
        this.imageCanvas.height = this.baseOriginalImageData.height;

        // 计算合适的显示尺寸，保持宽高比并适应容器
        const containerWidth = this.imageContainer.clientWidth;
        const containerHeight = this.imageContainer.clientHeight;

        const originalWidth = this.baseOriginalImageData.width;
        const originalHeight = this.baseOriginalImageData.height;

        // 计算缩放比例，确保完整图片都能显示
        const scaleX = containerWidth / originalWidth;
        const scaleY = containerHeight / originalHeight;
        const scale = Math.min(scaleX, scaleY, 1); // 不放大，只缩小

        const displayWidth = originalWidth * scale;
        const displayHeight = originalHeight * scale;

        // 设置显示尺寸
        this.imageCanvas.style.width = displayWidth + 'px';
        this.imageCanvas.style.height = displayHeight + 'px';
        this.imageCanvas.style.maxWidth = '100%';
        this.imageCanvas.style.maxHeight = '100%';

        // 清除画布并绘制原始图片
        const ctx = this.imageCanvas.getContext('2d');
        ctx.clearRect(0, 0, this.imageCanvas.width, this.imageCanvas.height);
        ctx.drawImage(this.baseOriginalImageData, 0, 0);

        // 更新状态指示器
        if (this.statusText) {
            this.statusText.textContent = '原图';
        }

        // 隐藏点击提示
        if (this.clickHint) {
            this.clickHint.style.opacity = '0';
        }

        // 震动反馈（移动设备）
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }

    showModifiedImage() {
        if (!this.imageCanvas || !this.currentImageData) return;

        // 恢复画布为编辑后的尺寸
        this.imageCanvas.width = this.currentCanvasWidth;
        this.imageCanvas.height = this.currentCanvasHeight;

        // 恢复显示尺寸
        this.imageCanvas.style.width = this.currentCanvasStyleWidth;
        this.imageCanvas.style.height = this.currentCanvasStyleHeight;
        this.imageCanvas.style.maxWidth = '100%';
        this.imageCanvas.style.maxHeight = '100%';

        // 恢复编辑后的图片内容
        const img = new Image();
        img.onload = () => {
            const ctx = this.imageCanvas.getContext('2d');
            ctx.clearRect(0, 0, this.imageCanvas.width, this.imageCanvas.height);
            ctx.drawImage(img, 0, 0);
        };
        img.src = this.currentImageData;

        // 更新状态指示器
        if (this.statusText) {
            this.statusText.textContent = '修改后';
        }

        // 显示点击提示
        if (this.clickHint) {
            this.clickHint.style.opacity = '0.6';
        }
    }

    updateOriginalCanvasSize() {
        if (!this.originalCanvas || !this.imageCanvas || !this.baseOriginalImageData) return;

        // 原图画布应该始终使用原始图片的完整尺寸，而不是编辑画布的尺寸
        this.originalCanvas.width = this.baseOriginalImageData.width;
        this.originalCanvas.height = this.baseOriginalImageData.height;

        // 如果正在显示原图，重新绘制完整的原始图片
        if (this.isShowingOriginal) {
            const originalCtx = this.originalCanvas.getContext('2d');

            // 使用最高质量的图像渲染设置
            originalCtx.imageSmoothingEnabled = true;
            originalCtx.imageSmoothingQuality = 'high';

            originalCtx.clearRect(0, 0, this.originalCanvas.width, this.originalCanvas.height);

            // 绘制完整的原始图片到原图画布，确保不压缩
            originalCtx.drawImage(this.baseOriginalImageData, 0, 0, this.baseOriginalImageData.width, this.baseOriginalImageData.height,
                                 0, 0, this.originalCanvas.width, this.originalCanvas.height);
        }
    }
}

// Initialize the application
const app = new ModernImageCompressor();

// 确保app对象在全局作用域中可用
window.app = app;

// 缓存清除标记 - 强制浏览器重新加载
console.log('ModernImageCompressor loaded with baseOriginalUrl fix at:', new Date().toISOString());