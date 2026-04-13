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
                            this._refreshData();
                        }
                    }
                }
            });
        },



        onHardDelete(e) {
            const id = e.detail.id;
            wx.showModal({
                title: '彻底删除',
                content: '此操作不可恢复，确定要永久删除这篇日记吗？',
                confirmText: '删除',
                confirmColor: '#FF4757',
                success: (res) => {
                    if (res.confirm) {
                        if (storage.deleteEntry(id)) {
                            this._refreshData();
                        }
                    }
                }
            });
        }
    }
});
