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
                moodIcon: this._moodIcon(entry.mood),
            })),
        });
    },

    _moodIcon(mood) {
        const map = { 1: 'icon-frown', 2: 'icon-annoyed', 3: 'icon-meh', 4: 'icon-smile', 5: 'icon-laugh' };
        return map[mood] || 'icon-meh';
    },

    onStartWriting() {
        wx.navigateTo({ url: '/pages/compose/index' });
    },
});
