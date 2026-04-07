const storage = require('../../utils/storage');
const util = require('../../utils/util');
const theme = require('../../utils/theme');

// 让组件在创建一瞬间就有最新的记忆参数，杀灭第一帧白屏
const initialThemeStyle = theme.getThemeStyleString();
const initialThemeColor = theme.getCurrentTheme().primary;

Component({
    options: {
        addGlobalClass: true
    },

    data: {
        hasEntries: false,
        recentEntries: [],
        statusBarHeight: 0,
        themeStyle: initialThemeStyle,
        themeColor: initialThemeColor
    },

    lifetimes: {
        attached() {
            const app = getApp();
            this.setData({
                statusBarHeight: app.globalData.statusBarHeight,
            });
            
            // 提前在首次渲染铺好主题色和页面骨架
            theme.applyTheme(this);
            this.onPageShow();
        }
    },

    methods: {
        onPageShow() {
            theme.applyTheme(this);
            // 每次显示时刷新数据
            this._refreshData();
        },

        _refreshData() {
            const entries = storage.getEntries();
            // 针对没有 weekday 老数据的保底回填。其他大量纯UI属性全部推至 WXS 渲染。大幅减轻 setData 通信负荷
            const recentEntries = entries.map(entry => {
                if (!entry.weekday && entry.date) {
                    const d = entry.createdAt ? new Date(entry.createdAt) : new Date(entry.date);
                    entry.weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()] || '';
                }
                return entry;
            });
            
            this.setData({
                hasEntries: recentEntries.length > 0,
                recentEntries: recentEntries
            });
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
        }
    }
});
