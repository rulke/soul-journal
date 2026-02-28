Component({
    data: {
        selected: 0,
        list: [
            { pagePath: '/pages/home/index', text: '日记', icon: 'icon-book' },
            { pagePath: '/pages/calendar/index', text: '日历', icon: 'icon-calendar' },
            { pagePath: '/pages/stats/index', text: '我的', icon: 'icon-user' },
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
