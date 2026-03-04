/**
 * 心语日记 — 主题颜色配置与管理
 */
const storage = require('./storage');

// 预设主题列表
const THEMES = [
    {
        id: 'pink',
        name: '治愈粉',
        primary: '#FF8CB3',
        primaryLight: 'rgba(255, 140, 179, 0.12)',
        primaryShadow: 'rgba(255, 140, 179, 0.3)',
        gradientStart: 'rgba(255, 140, 179, 0.25)',
        gradientEnd: 'rgba(255, 140, 179, 0)',
    },
    {
        id: 'purple',
        name: '薰衣草',
        primary: '#818CF8',
        primaryLight: 'rgba(129, 140, 248, 0.12)',
        primaryShadow: 'rgba(129, 140, 248, 0.3)',
        gradientStart: 'rgba(129, 140, 248, 0.25)',
        gradientEnd: 'rgba(129, 140, 248, 0)',
    },
    {
        id: 'green',
        name: '薄荷绿',
        primary: '#34D399',
        primaryLight: 'rgba(52, 211, 153, 0.12)',
        primaryShadow: 'rgba(52, 211, 153, 0.3)',
        gradientStart: 'rgba(52, 211, 153, 0.25)',
        gradientEnd: 'rgba(52, 211, 153, 0)',
    },
    {
        id: 'orange',
        name: '活力橙',
        primary: '#FB923C',
        primaryLight: 'rgba(251, 146, 60, 0.12)',
        primaryShadow: 'rgba(251, 146, 60, 0.3)',
        gradientStart: 'rgba(251, 146, 60, 0.25)',
        gradientEnd: 'rgba(251, 146, 60, 0)',
    },
    {
        id: 'blue',
        name: '天空蓝',
        primary: '#38BDF8',
        primaryLight: 'rgba(56, 189, 248, 0.12)',
        primaryShadow: 'rgba(56, 189, 248, 0.3)',
        gradientStart: 'rgba(56, 189, 248, 0.25)',
        gradientEnd: 'rgba(56, 189, 248, 0)',
    }
];

const THEME_KEY = 'soul_journal_theme';

/**
 * 获取当前持久化的主题详情
 */
function getCurrentTheme() {
    const themeId = wx.getStorageSync(THEME_KEY) || 'pink';
    return THEMES.find(t => t.id === themeId) || THEMES[0];
}

/**
 * 获取所有的主题配置集合
 */
function getAllThemes() {
    return THEMES;
}

/**
 * 设置并保存新主题
 * @param {string} themeId 
 */
function setTheme(themeId) {
    wx.setStorageSync(THEME_KEY, themeId);
}

/**
 * 生成可注入到 WXML style 属性中的 CSS 变量字符串
 */
function getThemeStyleString() {
    const theme = getCurrentTheme();
    return `
        --primary: ${theme.primary};
        --primary-light: ${theme.primaryLight};
        --primary-shadow: ${theme.primaryShadow};
        --chart-gradient-start: ${theme.gradientStart};
        --chart-gradient-end: ${theme.gradientEnd};
    `.replace(/\s+/g, ' ').trim();
}

/**
 * 在页面实例的 onShow（或任意位置）中快捷注入当前主题 CSS
 * 
 * @param {Object} pageInstance - 页面的 this 指针
 */
function applyTheme(pageInstance) {
    if (!pageInstance) return;
    const theme = getCurrentTheme();
    pageInstance.setData({
        themeStyle: getThemeStyleString(),
        themeColor: theme.primary,
        currentThemeId: theme.id
    });
}

/**
 * 全局换色引擎（遍历缓存页面立即响应主题更新）
 */
function updateAllThemes() {
    const app = getApp();
    if (app && app.globalData && app.globalData.pageInstances) {
        const instances = app.globalData.pageInstances;
        for (let key in instances) {
            const page = instances[key];
            if (page) {
                applyTheme(page);
                if (typeof page.getTabBar === 'function' && page.getTabBar()) {
                    page.getTabBar().applyTheme();
                }
            }
        }
    }
}

module.exports = {
    getAllThemes,
    getCurrentTheme,
    setTheme,
    getThemeStyleString,
    applyTheme,
    updateAllThemes
};
