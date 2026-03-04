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
        toolbarHeight: 120,
        isFocus: true,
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
            { id: 'bear', name: '微风', bg: '#F5F6F8', bgImg: '/images/papers/bear_grass.png' },
            { id: 'cherry', name: '樱花', bg: '#F5F6F8', bgImg: '/images/papers/cherry_blossom.png' },
            { id: 'dune', name: '荒野', bg: '#F5F6F8', bgImg: '/images/papers/pastel_dunes.png' },
            { id: 'bunny', name: '白兔', bg: '#F5F6F8', bgImg: '/images/papers/peek_bunny.png' },
            { id: 'starry', name: '星空', bg: '#F5F6F8', bgImg: '/images/papers/starry_night.png' },
            { id: 'rain', name: '落雨', bg: '#F5F6F8', bgImg: '/images/papers/raindrop.png' },
            { id: 'autumn', name: '秋叶', bg: '#F5F6F8', bgImg: '/images/papers/autumn_leaves.png' },
            { id: 'snow', name: '初雪', bg: '#F5F6F8', bgImg: '/images/papers/snowman.png' },
        ],
        customPapers: [],
    },

    onLoad() {
        const app = getApp();
        const currentTheme = theme.getCurrentTheme();

        // 加载已保存的自定义信纸
        let customPapers = [];
        try {
            const saved = wx.getStorageSync(CUSTOM_PAPERS_KEY);
            if (saved) customPapers = JSON.parse(saved);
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
        this.setData({ isFocus: true });
    },

    onTextareaBlur() {
        this.setData({ isFocus: false });
    },

    /**
     * 点击编辑器空白区域时，强制唤起键盘。
     * 因为 textarea 初始由于 auto-height 会很短，下面垫的极大空间无法接收文本框本身的 focus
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
        const id = e.currentTarget.dataset.id;
        const src = e.currentTarget.dataset.src;
        this.setData({
            selectedPaper: id,
            paperBg: '',
            customPaperSrc: src
        });
    },

    onLongPressCustomPaper(e) {
        const index = e.currentTarget.dataset.index;
        wx.showActionSheet({
            itemList: ['删除信纸'],
            itemColor: '#FF5252', // 红色删除按钮
            success: (res) => {
                if (res.tapIndex === 0) {
                    this._deleteCustomPaper(index);
                }
            }
        });
    },

    _deleteCustomPaper(index) {
        const customPapers = [...this.data.customPapers];
        customPapers.splice(index, 1);
        try {
            wx.setStorageSync(CUSTOM_PAPERS_KEY, JSON.stringify(customPapers));
        } catch (e) {
            console.warn('保存删除后的自定信纸失败:', e);
        }

        // 修改当前选中状态：
        // 如果删掉的是当前正在使用的信纸，切回系统默认信纸；如果删掉的是其它前面的信纸，我们要使目前的索引后移匹配
        let { selectedPaper, paperBg, customPaperSrc } = this.data;
        if (selectedPaper === `custom-${index}`) {
            selectedPaper = 'default';
            paperBg = '';
            customPaperSrc = '';
        } else if (selectedPaper.startsWith('custom-')) {
            const selectedIdx = parseInt(selectedPaper.split('-')[1], 10);
            if (selectedIdx > index) {
                // 原来选中的信纸下标递减了
                selectedPaper = `custom-${selectedIdx - 1}`;
            }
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
            const customPapers = [...this.data.customPapers, savedPath];
            // 保存路径列表到 storage
            try {
                wx.setStorageSync(CUSTOM_PAPERS_KEY, JSON.stringify(customPapers));
            } catch (e) {
                console.warn('保存自定义信纸列表失败:', e);
            }
            this.setData({
                customPapers,
                selectedPaper: `custom-${customPapers.length - 1}`,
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
