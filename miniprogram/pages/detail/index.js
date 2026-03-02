const storage = require('../../utils/storage');
const util = require('../../utils/util');
const theme = require('../../utils/theme');

const FONT_FAMILY_MAP = {
    default: '',
    serif: 'SimSun, STSong, serif',
    kai: 'KaiTi, STKaiti, serif',
    fangsong: 'FangSong, STFangsong, serif',
    rounded: '"PingFang SC", "Microsoft YaHei", sans-serif',
};

const PAPER_BG_MAP = {
    default: '',
    warm: 'background: linear-gradient(180deg, #FFF8E7, #FFECB3);',
    mint: 'background: linear-gradient(180deg, #E8F5E9, #C8E6C9);',
    sky: 'background: linear-gradient(180deg, #E3F2FD, #BBDEFB);',
    lavender: 'background: linear-gradient(180deg, #F3E5F5, #E1BEE7);',
    peach: 'background: linear-gradient(180deg, #FCE4EC, #F8BBD0);',
    night: 'background: linear-gradient(180deg, #263238, #37474F);',
};

Page({
    data: {
        statusBarHeight: 0,
        entry: null
    },

    onLoad(options) {
        const app = getApp();
        this.setData({ statusBarHeight: app.globalData.statusBarHeight });

        if (options.id) {
            const entry = storage.getEntryById(options.id);
            if (entry) {
                entry.moodIcon = util.moodToIcon(entry.mood);
                // 兆容旧数据：如果没有 time / weekday 则从 createdAt 反推
                if (!entry.time && entry.createdAt) {
                    const d = new Date(entry.createdAt);
                    entry.time = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
                }
                if (!entry.weekday) {
                    const d = entry.createdAt ? new Date(entry.createdAt) : new Date(entry.date);
                    entry.weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
                }
                // 映射字体和信纸样式
                entry.fontFamilyCss = FONT_FAMILY_MAP[entry.fontFamily] || '';
                entry.paperBgStyle = PAPER_BG_MAP[entry.paper] || '';
                entry.fontSize = entry.fontSize || 32;
                entry.fontColor = entry.fontColor || '#333333';
                this.setData({ entry });
            } else {
                wx.showToast({ title: '日记不存在', icon: 'error' });
                setTimeout(() => wx.navigateBack(), 1500);
            }
        }
    },

    onShow() {
        theme.applyTheme(this);
    },

    onBack() {
        wx.navigateBack();
    }
});
