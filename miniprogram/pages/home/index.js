const storage = require('../../utils/storage');
const util = require('../../utils/util');
const theme = require('../../utils/theme');
const { PAPER_BG_MAP } = require('../../utils/paper');

// 让组件在创建一瞬间就有最新的记忆参数，杀灭第一帧白屏
const initialThemeStyle = theme.getThemeStyleString();
const initialThemeColor = theme.getCurrentTheme().primary;

Page({
    data: {
        hasEntries: false,
        recentEntries: [],
        statusBarHeight: 0,
        scrollHeight: 500,
        themeStyle: initialThemeStyle,
        themeColor: initialThemeColor
    },

    onLoad() {
        const app = getApp();
        if (!app.globalData.pageInstances) app.globalData.pageInstances = {};
        app.globalData.pageInstances['home'] = this;

        const sysInfo = wx.getWindowInfo();
        const statusBarHeight = app.globalData.statusBarHeight;
        // 页面总高 - 状态栏 - 头部 - 标题栏 - tabBar等
        const scrollHeight = sysInfo.windowHeight - statusBarHeight - 10 - 180 - 50 - 100;
        this.setData({
            statusBarHeight,
            scrollHeight: scrollHeight > 200 ? scrollHeight : 400,
        });

        // 提前在首次渲染（onLoad 阶段）铺好主题色和页面骨架，彻底消灭切换时的白屏闪烁
        theme.applyTheme(this);
        this._refreshData();
    },

    onShow() {
        theme.applyTheme(this);
        // 同步 TabBar 选中状态
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().updateIndex(0);
            this.getTabBar().applyTheme(); // 稍后实现
        }

        // 每次显示时刷新数据
        this._refreshData();
    },

    _refreshData() {
        const entries = storage.getEntries();
        this.setData({
            hasEntries: entries.length > 0,
            recentEntries: entries.map(entry => {
                const fontColor = entry.fontColor || '';
                const paperBg = PAPER_BG_MAP[entry.paper] || '';
                const fontStyle = fontColor ? `color: ${fontColor};` : '';

                // 解析日期用于新布局
                const dateParts = (entry.date || '').split('-');
                const displayDay = dateParts[2] || '';
                const displayYearMonth = dateParts[0] + '.' + dateParts[1];

                return {
                    ...entry,
                    moodIcon: this._moodIcon(entry.mood),
                    fontStyle,
                    paperStyle: paperBg,
                    displayDay,
                    displayYearMonth,
                };
            }),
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

    // 左滑手势
    onSwipeStart(e) {
        this._touchStartX = e.changedTouches[0].clientX;
        this._touchStartY = e.changedTouches[0].clientY;
        this._swiping = false;
    },

    onSwipeMove(e) {
        const dx = e.changedTouches[0].clientX - this._touchStartX;
        const dy = e.changedTouches[0].clientY - this._touchStartY;
        // 只在水平滑动距离大于垂直时才触发
        if (Math.abs(dx) < Math.abs(dy)) return;
        this._swiping = true;
        const index = e.currentTarget.dataset.index;
        const swipeX = Math.max(Math.min(dx, 0), -80);
        const key = `recentEntries[${index}].swipeX`;
        this.setData({ [key]: swipeX });
    },

    onSwipeEnd(e) {
        const index = e.currentTarget.dataset.index;
        const dx = e.changedTouches[0].clientX - this._touchStartX;
        const key = `recentEntries[${index}].swipeX`;
        // 滑动超过 40px 则卡在删除位置，否则弹回
        this.setData({ [key]: dx < -40 ? -80 : 0 });
    },

    onHardDelete(e) {
        const id = e.currentTarget.dataset.id;
        wx.showModal({
            title: '彻底删除',
            content: '此操作不可恢复，确定要永久删除这篇日记吗？',
            confirmText: '删除',
            confirmColor: '#FF4757',
            success: (res) => {
                if (res.confirm) {
                    if (storage.deleteEntry(id)) {
                        wx.showToast({ title: '已删除', icon: 'success' });
                        this._refreshData();
                    }
                }
            }
        });
    },
});
