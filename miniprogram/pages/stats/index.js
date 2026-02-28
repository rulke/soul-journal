const storage = require('../../utils/storage');
const theme = require('../../utils/theme');

Page({
    data: {
        statusBarHeight: 0,
        totalEntries: 0,
        streak: 0,
        mostUsedWord: '—',
        moodData: [],
        hasData: false,
        themes: [],
    },

    onLoad() {
        const app = getApp();
        this.setData({
            statusBarHeight: app.globalData.statusBarHeight,
            themes: theme.getAllThemes()
        });
    },

    onShow() {
        theme.applyTheme(this);
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 2 });
            this.getTabBar().applyTheme();
        }
        this._refreshStats(); // Keep original name, or rename if _loadStats is intended as a new method. Sticking to _refreshStats as it's already defined.
    },

    onReady() {
        this._drawChart();
    },

    onChangeTheme(e) {
        const themeId = e.currentTarget.dataset.id;
        theme.setTheme(themeId);
        // 使当前页面立刻更新以体现效果
        theme.applyTheme(this);
        // 主动驱动 tabBar 变色（避免跳动）
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().applyTheme();
        }
        this._drawChart();
    },

    _refreshStats() {
        const stats = storage.getStats();

        // 动态计算心情趋势标签
        let moodTrend = '—';
        let moodArrow = '→';
        if (stats.moodData && stats.moodData.length >= 2) {
            const validMoods = stats.moodData.filter(d => d.value > 0);
            if (validMoods.length >= 2) {
                const recent = validMoods.slice(-3);
                const earlier = validMoods.slice(0, Math.max(1, validMoods.length - 3));
                const avgRecent = recent.reduce((s, d) => s + d.value, 0) / recent.length;
                const avgEarlier = earlier.reduce((s, d) => s + d.value, 0) / earlier.length;
                const diff = avgRecent - avgEarlier;
                if (diff > 0.5) { moodTrend = '上升'; moodArrow = '↗'; }
                else if (diff < -0.5) { moodTrend = '下降'; moodArrow = '↘'; }
                else { moodTrend = '稳定'; moodArrow = '→'; }
            } else if (validMoods.length === 1) {
                moodTrend = '刚开始'; moodArrow = '✨';
            }
        }

        // 动态计算日记增长率（本周 vs 上周）
        const allEntries = storage.getEntries();
        const now = new Date();
        let thisWeekCount = 0;
        let lastWeekCount = 0;
        allEntries.forEach(entry => {
            const d = new Date(entry.date);
            const daysDiff = Math.floor((now - d) / 86400000);
            if (daysDiff < 7) thisWeekCount++;
            else if (daysDiff < 14) lastWeekCount++;
        });
        let growthText = '新手';
        if (lastWeekCount > 0) {
            const pct = Math.round(((thisWeekCount - lastWeekCount) / lastWeekCount) * 100);
            growthText = pct >= 0 ? `+${pct}%` : `${pct}%`;
        } else if (thisWeekCount > 0) {
            growthText = '新增';
        }

        // 动态计算连续打卡状态
        let streakLabel = '加油';
        if (stats.streak >= 7) streakLabel = '火力全开';
        else if (stats.streak >= 3) streakLabel = '活跃';
        else if (stats.streak >= 1) streakLabel = '保持';

        this.setData({
            totalEntries: stats.totalEntries,
            streak: stats.streak,
            mostUsedWord: stats.mostUsedWord,
            moodData: stats.moodData,
            hasData: stats.totalEntries > 0,
            moodTrend,
            moodArrow,
            growthText,
            streakLabel,
        });

        // 重新绘制图表
        if (stats.totalEntries > 0) {
            setTimeout(() => this._drawChart(), 100);
        }
    },

    /**
     * 纯 Canvas 绘制心情波动面积图
     */
    _drawChart() {
        const data = this.data.moodData;
        if (!data || data.length === 0) return;

        const query = wx.createSelectorQuery();
        query.select('#moodChart')
            .fields({ node: true, size: true })
            .exec((res) => {
                if (!res[0]) return;

                const canvas = res[0].node;
                const ctx = canvas.getContext('2d');
                const dpr = wx.getWindowInfo().pixelRatio;
                const width = res[0].width;
                const height = res[0].height;

                canvas.width = width * dpr;
                canvas.height = height * dpr;
                ctx.scale(dpr, dpr);

                this._renderAreaChart(ctx, data, width, height);
            });
    },

    _renderAreaChart(ctx, data, w, h) {
        const paddingLeft = 10;
        const paddingRight = 10;
        const paddingTop = 20;
        const paddingBottom = 40;

        const chartW = w - paddingLeft - paddingRight;
        const chartH = h - paddingTop - paddingBottom;

        const maxVal = 5;
        const minVal = 0;
        const range = maxVal - minVal;

        // 计算数据点坐标
        const points = data.map((item, i) => ({
            x: paddingLeft + (i / (data.length - 1)) * chartW,
            y: paddingTop + chartH - ((item.value - minVal) / range) * chartH,
            label: item.day,
            value: item.value,
        }));

        // 清画布
        ctx.clearRect(0, 0, w, h);

        const currentTheme = theme.getCurrentTheme();

        // 绘制渐变填充区域
        const gradient = ctx.createLinearGradient(0, paddingTop, 0, h - paddingBottom);
        gradient.addColorStop(0, currentTheme.gradientStart || 'rgba(255, 140, 179, 0.25)');
        gradient.addColorStop(1, currentTheme.gradientEnd || 'rgba(255, 140, 179, 0)');

        ctx.beginPath();
        ctx.moveTo(points[0].x, h - paddingBottom);
        // 使用贝塞尔曲线平滑连接
        ctx.lineTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
            const cpx = (points[i - 1].x + points[i].x) / 2;
            ctx.bezierCurveTo(cpx, points[i - 1].y, cpx, points[i].y, points[i].x, points[i].y);
        }
        ctx.lineTo(points[points.length - 1].x, h - paddingBottom);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();

        // 绘制曲线
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
            const cpx = (points[i - 1].x + points[i].x) / 2;
            ctx.bezierCurveTo(cpx, points[i - 1].y, cpx, points[i].y, points[i].x, points[i].y);
        }
        ctx.strokeStyle = currentTheme.primary || '#FF8CB3';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // 绘制数据点
        points.forEach(p => {
            if (p.value > 0) {
                ctx.beginPath();
                ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fill();
                ctx.strokeStyle = '#FF8CB3';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        });

        // 绘制 X 轴标签
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 11px -apple-system';
        ctx.textAlign = 'center';
        points.forEach(p => {
            ctx.fillText(p.label, p.x, h - 10);
        });
    },
});
