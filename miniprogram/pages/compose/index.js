const storage = require('../../utils/storage');
const { compressImage, saveImageToLocal } = require('../../utils/util');
const theme = require('../../utils/theme');

const CUSTOM_PAPERS_KEY = 'soul_journal_custom_papers';


Page({
    data: {
        statusBarHeight: 0,
        content: '',
        mood: 3,
        imagePath: '',
        moods: [
            { value: 1, icon: 'icon-frown', label: '难过' },
            { value: 2, icon: 'icon-annoyed', label: '烦躁' },
            { value: 3, icon: 'icon-meh', label: '平静' },
            { value: 4, icon: 'icon-smile', label: '开心' },
            { value: 5, icon: 'icon-laugh', label: '兴奋' },
        ],
        // 工具栏
        activePanel: '',
        keyboardHeight: 0,
        toolbarHeight: 50, // 修正：该数值将拼接成 px。原先为 120px 会导致 240rpx 的诡异留白，现缩小至约 100rpx 的物理高度
        isFocus: false, // 禁用初始默认聚焦，防止进场一瞬间原生与前端数据冲突导致的闪缩循环
        // 字体
        fontSize: 32,
        fontSizeValue: 32,
        fontColor: '#333333',
        fontColorsRow1: [
            '#333333', '#4D8B7A', '#D4A0A0', '#E8A0BF', '#C0616B',
            '#8D6E63', '#A1887F', '#7CB342', '#00C853', '#78909C', '#B0BEC5',
        ],
        fontColorsRow2: [
            '#FFFFFF', '#F8BBD0', '#E91E90', '#FF4081', '#FF5252',
            '#9E9E9E', '#66BB6A', '#26A69A', '#9CCC65', '#AED581', '#DCE775',
        ],
        // 信纸
        paperTab: 'system',
        selectedPaper: 'default',
        paperBg: '',
        systemPapers: [
            { id: 'default', name: '默认', bg: '#F5F6F8' },
            { id: 'bear', name: '微风', bgImg: '/images/papers/bear_grass.png' },
            { id: 'cherry', name: '樱花', bgImg: '/images/papers/cherry_blossom.png' },
            { id: 'dune', name: '荒野', bgImg: '/images/papers/pastel_dunes.png' },
            { id: 'bunny', name: '白兔', bgImg: '/images/papers/peek_bunny.png' },
            { id: 'starry', name: '星空', bgImg: '/images/papers/starry_night.png' },
            { id: 'rain', name: '落雨', bgImg: '/images/papers/raindrop.png' },
            { id: 'autumn', name: '秋叶', bgImg: '/images/papers/autumn_leaves.png' },
            { id: 'snow', name: '初雪', bgImg: '/images/papers/snowman.png' },
        ],
        customPapers: [],
    },

    onLoad() {
        const app = getApp();
        const currentTheme = theme.getCurrentTheme();

        // 加载已保存的自定义信纸（兼容旧版字符串数组格式）
        let customPapers = [];
        try {
            const saved = wx.getStorageSync(CUSTOM_PAPERS_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                // 向后兼容：旧格式为路径字符串数组，迁移为 {id, src} 对象数组
                customPapers = parsed.map((item, idx) => {
                    if (typeof item === 'string') {
                        return { id: 'cp_legacy_' + idx, src: item };
                    }
                    return item;
                });
            }
        } catch (e) {
            console.warn('加载自定义信纸失败:', e);
        }

        this.setData({
            statusBarHeight: app.globalData.statusBarHeight,
            themeStyle: theme.getThemeStyleString(),
            themeColor: currentTheme.primary,
            customPapers,
        });

        // 监听键盘高度变化
        wx.onKeyboardHeightChange(res => {
            this.setData({ keyboardHeight: res.height });
        });
    },

    onUnload() {
        wx.offKeyboardHeightChange();
    },

    onContentInput(e) {
        this.data.content = e.detail.value;
    },

    // 工具栏面板切换
    onTogglePanel(e) {
        const panel = e.currentTarget.dataset.panel;
        this.setData({
            activePanel: this.data.activePanel === panel ? '' : panel,
        });
    },

    onTextareaFocus() {
        const update = { isFocus: true };
        if (this.data.activePanel) update.activePanel = '';
        this.setData(update);
    },

    onTextareaBlur() {
        this.setData({ isFocus: false });
    },

    /**
     * 点击编辑器空白区域时，强制唤起键盘。
     * 因为 textarea 高度固定占满容器，下方的空白区域不会直接触发 focus
     */
    onEditorClick() {
        if (!this.data.isFocus) {
            this.setData({ isFocus: true });
        }
    },

    // 字体大小
    onFontSizeChange(e) {
        this.setData({
            fontSize: e.detail.value,
            fontSizeValue: e.detail.value,
        });
    },

    // 字体颜色
    onFontColorChange(e) {
        this.setData({
            fontColor: e.currentTarget.dataset.color,
        });
    },

    // 心情选择
    onMoodSelect(e) {
        this.setData({ mood: e.currentTarget.dataset.mood });
    },

    // 图片 - 从相册
    onChooseImage() {
        this._pickImage('album');
    },

    // 图片 - 拍照
    onTakePhoto() {
        this._pickImage('camera');
    },

    // 图片 - 通用选取
    async _pickImage(source) {
        try {
            const res = await wx.chooseMedia({
                count: 1,
                mediaType: ['image'],
                sourceType: [source],
                sizeType: ['compressed'],
            });
            const tempPath = res.tempFiles[0].tempFilePath;
            const compressed = await compressImage(tempPath, 60);
            this.setData({ imagePath: compressed, activePanel: '' });
        } catch (e) {
            if (e.errMsg && e.errMsg.includes('cancel')) return;
            console.error('选取图片失败:', e);
        }
    },

    onRemoveImage() {
        this.setData({ imagePath: '' });
    },

    // 信纸
    onPaperTab(e) {
        this.setData({ paperTab: e.currentTarget.dataset.tab });
    },

    onSelectPaper(e) {
        const id = e.currentTarget.dataset.id;
        const paper = this.data.systemPapers.find(p => p.id === id);

        let customPaperSrc = '';
        let paperBg = '';

        if (paper) {
            if (paper.bgImg) {
                customPaperSrc = paper.bgImg;
                paperBg = '';
            } else {
                paperBg = id === 'default' ? '' : `background: ${paper.bg};`;
            }
        }

        this.setData({
            selectedPaper: id,
            paperBg,
            customPaperSrc
        });
    },

    onSelectCustomPaper(e) {
        const paperId = e.currentTarget.dataset.id;
        const src = e.currentTarget.dataset.src;
        this.setData({
            selectedPaper: paperId,
            paperBg: '',
            customPaperSrc: src
        });
    },

    onLongPressCustomPaper(e) {
        const paperId = e.currentTarget.dataset.id;
        wx.showActionSheet({
            itemList: ['删除信纸'],
            itemColor: '#FF5252',
            success: (res) => {
                if (res.tapIndex === 0) {
                    this._deleteCustomPaper(paperId);
                }
            }
        });
    },

    _deleteCustomPaper(paperId) {
        const customPapers = this.data.customPapers.filter(p => p.id !== paperId);
        try {
            wx.setStorageSync(CUSTOM_PAPERS_KEY, JSON.stringify(customPapers));
        } catch (e) {
            console.warn('保存删除后的自定信纸失败:', e);
        }

        // 如果删掉的是当前正在使用的信纸，切回系统默认
        let { selectedPaper, paperBg, customPaperSrc } = this.data;
        if (selectedPaper === paperId) {
            selectedPaper = 'default';
            paperBg = '';
            customPaperSrc = '';
        }

        this.setData({
            customPapers,
            selectedPaper,
            paperBg,
            customPaperSrc
        });

        wx.showToast({ title: '已删除', icon: 'success' });
    },

    async onUploadPaper() {
        try {
            const res = await wx.chooseMedia({
                count: 1,
                mediaType: ['image'],
                sourceType: ['album'],
            });
            const tempPath = res.tempFiles[0].tempFilePath;
            // 持久化图片到本地文件系统
            const savedPath = await saveImageToLocal(tempPath);
            // 生成唯一 ID，避免数组索引导致删除后旧日记信纸错乱
            const newPaper = {
                id: 'cp_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
                src: savedPath
            };
            const customPapers = [...this.data.customPapers, newPaper];
            try {
                wx.setStorageSync(CUSTOM_PAPERS_KEY, JSON.stringify(customPapers));
            } catch (e) {
                console.warn('保存自定义信纸列表失败:', e);
            }
            this.setData({
                customPapers,
                selectedPaper: newPaper.id,
                paperBg: '',
                customPaperSrc: savedPath
            });
        } catch (e) {
            if (e.errMsg && e.errMsg.includes('cancel')) return;
        }
    },

    // 保存
    async onSave() {
        if (!this.data.content.trim()) {
            wx.showToast({ title: '请填些内容再保存', icon: 'none' });
            return;
        }

        wx.showLoading({ title: '保存中...' });

        try {
            let savedImagePath = '';
            if (this.data.imagePath) {
                savedImagePath = await saveImageToLocal(this.data.imagePath);
            }

            storage.addEntry({
                title: '',
                content: this.data.content.trim(),
                mood: this.data.mood,
                imagePath: savedImagePath,
                fontSize: this.data.fontSize,
                fontColor: this.data.fontColor,
                paper: this.data.selectedPaper,
            });

            wx.hideLoading();
            wx.showToast({ title: '保存成功', icon: 'success' });

            setTimeout(() => {
                wx.navigateBack();
            }, 800);
        } catch (e) {
            wx.hideLoading();
            console.error('保存失败:', e);
            wx.showToast({ title: '保存失败', icon: 'error' });
        }
    },

    onClose() {
        if (this.data.content.trim()) {
            wx.showModal({
                title: '放弃编辑？',
                content: '您的内容尚未保存，确定要离开吗？',
                confirmText: '离开',
                cancelText: '继续编辑',
                success: (res) => {
                    if (res.confirm) {
                        wx.navigateBack();
                    }
                },
            });
        } else {
            wx.navigateBack();
        }
    },
});
