const storage = require('../../utils/storage');
const util = require('../../utils/util');
const theme = require('../../utils/theme');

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
        theme.applyTheme(this);
        // 同步 TabBar 选中状态
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 0 });
            this.getTabBar().applyTheme(); // 稍后实现
        }
        // 每次显示时刷新数据
        this._refreshData();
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

    onViewEntry(e) {
        const id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: `/pages/detail/index?id=${id}` });
    },

    onDeleteEntry(e) {
        const id = e.currentTarget.dataset.id;
        wx.showModal({
            title: '放飞日记',
            content: '确定要将这篇日记放飞吗？',
            confirmText: '放飞',
            confirmColor: this.data.themeColor || '#FF8CB3',
            success: (res) => {
                if (res.confirm) {
                    if (storage.flyEntry(id)) {
                        wx.showToast({ title: '已放飞', icon: 'success' });
                        this._refreshData();
                    }
                }
            }
        });
    },
});
