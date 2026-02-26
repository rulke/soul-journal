const storage = require('../../utils/storage');

Page({
    data: {
        hasEntries: false,
        recentEntries: [],
        statusBarHeight: 0,
    },

    onLoad() {
        const app = getApp();
        this.setData({ statusBarHeight: app.globalData.statusBarHeight });
    },

    onShow() {
        // 每次显示时刷新数据
        this._refreshData();

        // 同步 TabBar 选中状态
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 0 });
        }
    },

    _refreshData() {
        const entries = storage.getEntries();
        this.setData({
            hasEntries: entries.length > 0,
            recentEntries: entries.slice(0, 5).map(entry => ({
                ...entry,
                moodEmoji: this._moodEmoji(entry.mood),
            })),
        });
    },

    _moodEmoji(mood) {
        const map = { 1: '😢', 2: '😕', 3: '😐', 4: '🙂', 5: '😊' };
        return map[mood] || '😐';
    },

    onStartWriting() {
        wx.navigateTo({ url: '/pages/compose/index' });
    },
});
