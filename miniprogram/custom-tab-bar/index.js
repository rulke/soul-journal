const theme = require('../utils/theme');

const initialThemeStyle = theme.getThemeStyleString();
const initialThemeColor = theme.getCurrentTheme().primary;

Component({
    data: {
        selected: 0,
        list: [
            { pagePath: '/pages/home/index', text: '日记', icon: 'icon-book' },
            { pagePath: '/pages/calendar/index', text: '日历', icon: 'icon-calendar' },
            { pagePath: '/pages/stats/index', text: '我的', icon: 'icon-user' },
        ],
        themeStyle: initialThemeStyle,
        themeColor: initialThemeColor,
        noTransition: false, // 是否临时禁用动画
    },

    attached() {
        const app = getApp();
        // 作为完全独立的组件挂载点，诞生之时第一瞬间先自救，不坐等爹的 onShow 发包就能直接渲染色泽
        this.applyTheme();

        // 初始化水珠为上一个页面的坐标位置（没有则不动）
        if (typeof app.globalData.lastTabIndex !== 'undefined') {
            this.setData({ selected: app.globalData.lastTabIndex });
        }
    },

    methods: {
        applyTheme() {
            const currentTheme = theme.getCurrentTheme();
            this.setData({
                themeStyle: theme.getThemeStyleString(),
                themeColor: currentTheme.primary
            });
        },

        updateIndex(index) {
            const app = getApp();
            const lastIndex = app.globalData.lastTabIndex;

            // 如果没有起跳历史，或者起跳点就是目标点，直接赋值即可
            if (typeof lastIndex === 'undefined' || lastIndex === index) {
                this.setData({ selected: index, noTransition: false });
                return;
            }

            // 【状态消费】将本次的下落点立刻覆写为新的全局记录点
            // 目的是防止你从这个 Tab 页去往某个二级页面（比如写日记内页），退回来触发 onShow 时再次播放这个滑移。
            app.globalData.lastTabIndex = index;

            // 【核心欺骗机制】
            // 1. 关闭动画，让水珠“瞬间”回到昨天用户刚点下去的位置
            this.setData({
                noTransition: true,
                selected: lastIndex
            }, () => {
                // 2. 确保渲染完成（微信的 setData 回调），强制流出一点时间给系统重绘
                setTimeout(() => {
                    // 3. 打开动画，向着最终真正被激活的面板发起长轴弹性冲刺！
                    this.setData({
                        noTransition: false,
                        selected: index
                    });
                }, 50);
            });
        },

        switchTab(e) {
            const index = e.currentTarget.dataset.index;
            if (index === this.data.selected) return;
            
            // 触发组件事件给宿主 SPA 页面
            this.triggerEvent('change', { index });
            
            // 直接更新内部动画状态
            this.updateSPAIndex(index);
        },

        updateSPAIndex(index) {
            const lastIndex = this.data.selected;
            
            // 【核心欺骗机制】
            // 1. 关闭动画，让水珠“瞬间”回到昨天用户刚点下去的位置
            this.setData({
                noTransition: true,
                selected: lastIndex
            }, () => {
                // 2. 确保渲染完成（微信的 setData 回调），强制流出一点时间给系统重绘
                setTimeout(() => {
                    // 3. 打开动画，向着最终真正被激活的面板发起长轴弹性冲刺！
                    this.setData({
                        noTransition: false,
                        selected: index
                    });
                }, 50);
            });
        }
    },
});
