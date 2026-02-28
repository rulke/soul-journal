const storage = require('../../utils/storage');
const util = require('../../utils/util');
const theme = require('../../utils/theme');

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
