const storage = require('../../utils/storage');
const util = require('../../utils/util');
const theme = require('../../utils/theme');
const { PAPER_BG_MAP } = require('../../utils/paper');

Page({
    data: {
        statusBarHeight: 0,
        entry: null
    },

    onLoad(options) {
        const app = getApp();
        this.setData({ statusBarHeight: app.globalData.statusBarHeight });

        if (options.id) {
            const entry = storage.getEntryById(options.id);
            if (entry) {
                entry.moodIcon = util.moodToIcon(entry.mood);
                // 兆容旧数据：如果没有 time / weekday 则从 createdAt 反推
                if (!entry.time && entry.createdAt) {
                    const d = new Date(entry.createdAt);
                    entry.time = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
                }
                if (!entry.weekday) {
                    const d = entry.createdAt ? new Date(entry.createdAt) : new Date(entry.date);
                    entry.weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
                }
                // 映射字体和信纸样式
                entry.paperBgStyle = PAPER_BG_MAP[entry.paper] || '';
                entry.fontSize = entry.fontSize || 32;
                entry.fontColor = entry.fontColor || '#333333';
                this.setData({ entry });
            } else {
                wx.showToast({ title: '日记不存在', icon: 'error' });
                setTimeout(() => wx.navigateBack(), 1500);
            }
        }
    },

    onShow() {
        theme.applyTheme(this);
    },

    onBack() {
        wx.navigateBack();
    }
});
