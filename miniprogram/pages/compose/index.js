const storage = require('../../utils/storage');
const { compressImage, saveImageToLocal } = require('../../utils/util');
const theme = require('../../utils/theme');

// 字体 ID → CSS font-family 映射
const FONT_FAMILY_MAP = {
    default: '',
    serif: 'SimSun, STSong, serif',
    kai: 'KaiTi, STKaiti, serif',
    fangsong: 'FangSong, STFangsong, serif',
    rounded: '"PingFang SC", "Microsoft YaHei", sans-serif',
};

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
        fontFamily: 'default',
        fontFamilyCss: '',
        fontColors: [
            '#333333', '#4D8B7A', '#D4A0A0', '#E8A0BF', '#C0616B',
            '#8D6E63', '#A1887F', '#7CB342', '#00C853',
            '#FFFFFF', '#F8BBD0', '#E91E90', '#FF4081', '#FF5252',
            '#9E9E9E', '#66BB6A', '#26A69A', '#9CCC65',
            '#78909C', '#B0BEC5', '#AED581', '#DCE775',
        ],
        fontFamilies: [
            { id: 'default', name: '默认字体' },
            { id: 'serif', name: '宋体' },
            { id: 'kai', name: '楷体' },
            { id: 'fangsong', name: '仿宋' },
            { id: 'rounded', name: '圆体' },
        ],
        // 信纸
        paperTab: 'system',
        selectedPaper: 'default',
        paperBg: '',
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
            this.setData({ keyboardHeight: height });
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
        if (this.data.activePanel) {
            this.setData({ activePanel: '' });
        }
    },

    onTextareaBlur() { },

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

    // 选择字体
    onSelectFont() {
        const names = this.data.fontFamilies.map(f => f.name);
        wx.showActionSheet({
            itemList: names,
            success: (res) => {
                const selected = this.data.fontFamilies[res.tapIndex];
                this.setData({
                    fontFamily: selected.id,
                    fontFamilyCss: FONT_FAMILY_MAP[selected.id] || '',
                });
            },
        });
    },

    // 心情选择
    onMoodSelect(e) {
        this.setData({ mood: e.currentTarget.dataset.mood });
    },

    // 图片 - 从相册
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

    // 图片 - 拍照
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
        const id = e.currentTarget.dataset.id;
        const paper = this.data.systemPapers.find(p => p.id === id);
        const bg = paper ? paper.bg : '';
        this.setData({
            selectedPaper: id,
            paperBg: id === 'default' ? '' : `background: ${bg};`,
        });
    },

    onSelectCustomPaper(e) {
        const id = e.currentTarget.dataset.id;
        const src = e.currentTarget.dataset.src;
        this.setData({
            selectedPaper: id,
            paperBg: `background-image: url(${src}); background-size: cover; background-position: center;`,
        });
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
                paperBg: `background-image: url(${src}); background-size: cover; background-position: center;`,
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
                fontFamily: this.data.fontFamily,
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
