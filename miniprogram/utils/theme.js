/**
 * 心羽日记 — 主题颜色配置与管理
 */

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
const MODE_KEY = 'soul_journal_mode';

function getMode() {
    let mode = wx.getStorageSync(MODE_KEY);
    if (!mode) {
        try {
            mode = wx.getSystemInfoSync().theme || 'light';
        } catch(e) {
            mode = 'light';
        }
    }
    return mode;
}

function toggleMode() {
    const current = getMode();
    const next = current === 'dark' ? 'light' : 'dark';
    wx.setStorageSync(MODE_KEY, next);
    return next;
}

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
    const mode = getMode();
    
    let modeVars = '';
    if (mode === 'dark') {
        modeVars = `
            --bg: #121212;
            --bg-card: rgba(30, 30, 30, 0.95);
            --bg-card-solid: #1e1e1e;
            --border-card: rgba(255, 255, 255, 0.05);
            --text-primary: #f1f5f9;
            --text-secondary: #94a3b8;
            --text-tertiary: #64748b;
            --divider: #333333;
            --header-bg: #1A1A1A;
            --header-text: #f1f5f9;
        `;
    } else {
        modeVars = `
            --bg: #F5F6F8;
            --bg-card: rgba(255, 255, 255, 0.95);
            --bg-card-solid: #ffffff;
            --border-card: rgba(255, 255, 255, 0.8);
            --text-primary: #333333;
            --text-secondary: #666666;
            --text-tertiary: #999999;
            --divider: #eeeeee;
            --header-bg: ${theme.primary};
            --header-text: #ffffff;
        `;
    }

    return `
        --primary: ${theme.primary};
        --primary-light: ${theme.primaryLight};
        --primary-shadow: ${theme.primaryShadow};
        --chart-gradient-start: ${theme.gradientStart};
        --chart-gradient-end: ${theme.gradientEnd};
        ${modeVars}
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
    const mode = getMode();
    pageInstance.setData({
        themeStyle: getThemeStyleString(),
        themeColor: theme.primary,
        currentThemeId: theme.id,
        isDarkMode: mode === 'dark'
    });
}

/**
 * 全局换色引擎（遍历缓存页面立即响应主题更新）
 */
function updateAllThemes() {
    const pages = getCurrentPages();
    pages.forEach(page => {
        applyTheme(page);
        
        // ---- 针对新版 SPA 单页架构，全局穿透查找所有被降级的组件并强制刷新皮肤 ----
        if (typeof page.selectAllComponents === 'function') {
            const spaTabs = page.selectAllComponents('.spa-tab');
            spaTabs.forEach(comp => {
                applyTheme(comp);
                // 触发它们可能原本在 onShow 里的重新计算图表等刷新逻辑
                if (typeof comp.onPageShow === 'function') {
                    // 如果有需要特定强刷的数据，可以调用，但只需要皮肤更新，所以直接 applyTheme 即可
                }
            });

            const customTabBar = page.selectComponent('#custom-tab-bar');
            if (customTabBar && typeof customTabBar.applyTheme === 'function') {
                customTabBar.applyTheme();
            }
        }

        // 兼容原生的底部 TabBar 栈（双重保障）
        if (typeof page.getTabBar === 'function' && page.getTabBar()) {
            page.getTabBar().applyTheme();
        }
    });
}

module.exports = {
    getAllThemes,
    getCurrentTheme,
    setTheme,
    getThemeStyleString,
    applyTheme,
    updateAllThemes,
    getMode,
    toggleMode
};
