Component({
    data: {
        selected: 0,
        list: [
            { pagePath: '/pages/home/index', text: '主页', emoji: '🏠' },
            { pagePath: '/pages/calendar/index', text: '日历', emoji: '📅' },
            { pagePath: '/pages/stats/index', text: '统计', emoji: '📊' },
        ],
    },

    methods: {
        switchTab(e) {
            const index = e.currentTarget.dataset.index;
            const url = this.data.list[index].pagePath;
            wx.switchTab({ url });
        },
    },
});
