App({
  globalData: {
    theme: 'light',
    statusBarHeight: 0,
  },

  onLaunch() {
    // 获取系统信息
    const systemInfo = wx.getWindowInfo();
    this.globalData.statusBarHeight = systemInfo.statusBarHeight || 20;

    // 检测暗色模式
    const appInfo = wx.getAppBaseInfo();
    this.globalData.theme = appInfo.theme || 'light';

    // 监听主题切换
    wx.onThemeChange((result) => {
      this.globalData.theme = result.theme;
    });
  },
});
