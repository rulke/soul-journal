const theme = require('../../utils/theme');

const initialThemeStyle = theme.getThemeStyleString();
const initialThemeColor = theme.getCurrentTheme().primary;

Page({
    data: {
        currentTab: 0,
        renderedTabs: {
            0: true, // 默认渲染主页
            1: false,
            2: false
        },
        themeStyle: initialThemeStyle,
        themeColor: initialThemeColor
    },

    onLoad() {
        theme.applyTheme(this);
    },

    onShow() {
        theme.applyTheme(this);
        // 通知活着的组件触发相当于 onShow 的事件
        this._notifyActiveTabShow();
    },

    onTabChange(e) {
        const index = e.detail.index;
        if (this.data.currentTab === index) return;

        const updateData = { currentTab: index };
        if (!this.data.renderedTabs[index]) {
            updateData[`renderedTabs.${index}`] = true;
        }

        this.setData(updateData, () => {
            this._notifyActiveTabShow();
        });
    },

    _notifyActiveTabShow() {
        // 调用子组件中专门定义的方法 `onPageShow`
        const tabMap = {
            0: '#tab-0',
            1: '#tab-1',
            2: '#tab-2'
        };
        const activeComp = this.selectComponent(tabMap[this.data.currentTab]);
        if (activeComp && typeof activeComp.onPageShow === 'function') {
            activeComp.onPageShow();
        }
    }
});
