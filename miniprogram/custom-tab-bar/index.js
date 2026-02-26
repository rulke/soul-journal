Component({
    data: {
        selected: 0,
        list: [
            { pagePath: '/pages/home/index', text: '主页', icon: 'home' },
            { pagePath: '/pages/calendar/index', text: '日历', icon: 'calendar' },
            { pagePath: '/pages/stats/index', text: '统计', icon: 'stats' },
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
