const storage = require('../../utils/storage');
const { compressImage, saveImageToLocal } = require('../../utils/util');
const theme = require('../../utils/theme');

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
        toolbarHeight: 120,
        // 字体
        fontSize: 32,
        fontSizeValue: 32,
        fontColor: '#333333',
        fontColors: [
            '#333333', '#5B7083', '#8B6914',
            '#C0392B', '#E74C8B', '#9B59B6',
            '#2980B9', '#27AE60', '#16A085',
            '#F39C12', '#D35400', '#7F8C8D',
            '#2C3E50', '#E91E63', '#FF5722',
            '#795548', '#607D8B', '#000000',
        ],
        // 信纸
        paperTab: 'system',
        selectedPaper: 'default',
        systemPapers: [
            { id: 'default', name: '默认', bg: '#F5F6F8' },
            { id: 'warm', name: '暖阳', bg: 'linear-gradient(180deg, #FFF8E7, #FFECB3)' },
            { id: 'mint', name: '薄荷', bg: 'linear-gradient(180deg, #E8F5E9, #C8E6C9)' },
            { id: 'sky', name: '天空', bg: 'linear-gradient(180deg, #E3F2FD, #BBDEFB)' },
            { id: 'lavender', name: '薰衣草', bg: 'linear-gradient(180deg, #F3E5F5, #E1BEE7)' },
            { id: 'peach', name: '蜜桃', bg: 'linear-gradient(180deg, #FCE4EC, #F8BBD0)' },
            { id: 'night', name: '夜幕', bg: 'linear-gradient(180deg, #263238, #37474F)' },
        ],
        customPapers: [],
    },

    onLoad() {
        const app = getApp();
        const currentTheme = theme.getCurrentTheme();
        this.setData({
            statusBarHeight: app.globalData.statusBarHeight,
            themeStyle: theme.getThemeStyleString(),
            themeColor: currentTheme.primary,
        });

        // 监听键盘高度变化
        wx.onKeyboardHeightChange(res => {
            const height = res.height;
            this.setData({
                keyboardHeight: height,
            });
            // 键盘收起时关闭面板
            if (height === 0 && this.data.activePanel) {
                this.setData({ activePanel: '' });
            }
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
        // 聚焦时如果有面板打开则关闭
        if (this.data.activePanel) {
            this.setData({ activePanel: '' });
        }
    },

    onTextareaBlur() {
        // 不做处理，由面板按钮控制
    },

    // 字体设置
    onFontSizeChange(e) {
        this.setData({
            fontSize: e.detail.value,
            fontSizeValue: e.detail.value,
        });
    },

    onFontColorChange(e) {
        this.setData({
            fontColor: e.currentTarget.dataset.color,
        });
    },

    // 心情选择
    onMoodSelect(e) {
        const mood = e.currentTarget.dataset.mood;
        this.setData({ mood });
    },

    // 图片
    async onChooseImage() {
        try {
            const res = await wx.chooseMedia({
                count: 1,
                mediaType: ['image'],
                sourceType: ['album'],
                sizeType: ['compressed'],
            });
            const tempPath = res.tempFiles[0].tempFilePath;
            const compressed = await compressImage(tempPath, 60);
            this.setData({ imagePath: compressed, activePanel: '' });
        } catch (e) {
            if (e.errMsg && e.errMsg.includes('cancel')) return;
            console.error('选择图片失败:', e);
        }
    },

    async onTakePhoto() {
        try {
            const res = await wx.chooseMedia({
                count: 1,
                mediaType: ['image'],
                sourceType: ['camera'],
                sizeType: ['compressed'],
            });
            const tempPath = res.tempFiles[0].tempFilePath;
            const compressed = await compressImage(tempPath, 60);
            this.setData({ imagePath: compressed, activePanel: '' });
        } catch (e) {
            if (e.errMsg && e.errMsg.includes('cancel')) return;
            console.error('拍照失败:', e);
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
        this.setData({ selectedPaper: e.currentTarget.dataset.id });
    },

    onSelectCustomPaper(e) {
        this.setData({ selectedPaper: e.currentTarget.dataset.id });
    },

    async onUploadPaper() {
        try {
            const res = await wx.chooseMedia({
                count: 1,
                mediaType: ['image'],
                sourceType: ['album'],
            });
            const src = res.tempFiles[0].tempFilePath;
            const customPapers = [...this.data.customPapers, src];
            this.setData({
                customPapers,
                selectedPaper: `custom-${customPapers.length - 1}`,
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
