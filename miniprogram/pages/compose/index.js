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
            { value: 1, icon: 'icon-frown' },
            { value: 2, icon: 'icon-annoyed' },
            { value: 3, icon: 'icon-meh' },
            { value: 4, icon: 'icon-smile' },
            { value: 5, icon: 'icon-laugh' },
        ],
        canSave: false,
    },

    onLoad() {
        const app = getApp();
        this.setData({ statusBarHeight: app.globalData.statusBarHeight });
    },

    onShow() {
        theme.applyTheme(this);
    },

    onContentInput(e) {
        // 静默存储内容，不触发视图渲染（避免打断原生输入法）
        this.data.content = e.detail.value;
        // 延迟更新按钮状态，防止 DOM 重渲染导致 textarea 失焦
        if (this._canSaveTimer) clearTimeout(this._canSaveTimer);
        this._canSaveTimer = setTimeout(() => {
            const canSave = e.detail.value.trim().length > 0;
            if (this.data.canSave !== canSave) {
                this.setData({ canSave });
            }
        }, 150);
    },

    onMoodSelect(e) {
        const mood = e.currentTarget.dataset.mood;
        this.setData({ mood });
    },

    async onChooseImage() {
        try {
            const res = await wx.chooseMedia({
                count: 1,
                mediaType: ['image'],
                sourceType: ['album', 'camera'],
                sizeType: ['compressed'],
            });

            const tempPath = res.tempFiles[0].tempFilePath;
            // 压缩图片
            const compressed = await compressImage(tempPath, 60);
            this.setData({ imagePath: compressed });
        } catch (e) {
            if (e.errMsg && e.errMsg.includes('cancel')) return;
            console.error('选择图片失败:', e);
        }
    },

    onRemoveImage() {
        this.setData({ imagePath: '' });
    },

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
