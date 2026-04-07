const theme = require('../../utils/theme');

Page({
    data: {
        themeStyle: '',
        themeColor: '',
        statusBarHeight: 0
    },

    onLoad() {
        const app = getApp();
        this.setData({ statusBarHeight: app.globalData.statusBarHeight });
        theme.applyTheme(this);
    },

    onBack() {
        wx.navigateBack();
    }
});
