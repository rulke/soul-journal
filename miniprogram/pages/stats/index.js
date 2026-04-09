const storage = require('../../utils/storage');
const theme = require('../../utils/theme');

const initialThemeStyle = theme.getThemeStyleString();
const initialThemeColor = theme.getCurrentTheme().primary;

Component({
    options: {
        addGlobalClass: true
    },

    data: {
        statusBarHeight: 0,
        totalEntries: 0,
        streak: 0,
        mostUsedWord: '—',
        moodData: [],
        themes: [],
        exportStartDate: '',
        exportEndDate: '',
        themeStyle: initialThemeStyle,
        themeColor: initialThemeColor,
        currentThemeId: theme.getCurrentTheme().id
    },

    lifetimes: {
        attached() {
            const app = getApp();
            this.setData({
                statusBarHeight: app.globalData.statusBarHeight,
                themes: theme.getAllThemes()
            });

            // 首屏无缝预渲染
            theme.applyTheme(this);
            this._refreshStats();
        },
        ready() {
            this._drawChart();
        }
    },

    methods: {
        onPageShow() {
            theme.applyTheme(this);
            this._refreshStats();
        },

        onToggleMode() {
            theme.toggleMode();
            theme.updateAllThemes();
            // 重绘图表以适配可能改变的背景色及文本色
            this._drawChart();
        },

        onChangeTheme(e) {
            const themeId = e.currentTarget.dataset.id;
            theme.setTheme(themeId);

            // 调用全局同步 API，把所有的页面、色系和它自带的 TabBar 组件全都暴力刷新成新主题！
            theme.updateAllThemes();
            
            this.setData({ currentThemeId: themeId });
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
            if (stats.streak >= 5) streakLabel = '火力全开';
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

        // 导出日期选择
        onExportStartChange(e) {
            this.setData({ exportStartDate: e.detail.value });
        },

        onExportEndChange(e) {
            this.setData({ exportEndDate: e.detail.value });
        },

        // 获取筛选后的日记
        _getFilteredEntries() {
            const entries = storage.getEntries();
            const { exportStartDate, exportEndDate } = this.data;
            return entries.filter(entry => {
                if (entry.isFlown) return false;
                if (exportStartDate && entry.date < exportStartDate) return false;
                if (exportEndDate && entry.date > exportEndDate) return false;
                return true;
            });
        },

        // 导出 Word
        onExportWord() {
            const entries = this._getFilteredEntries();
            if (entries.length === 0) {
                wx.showToast({ title: '没有可导出的日记', icon: 'none' });
                return;
            }

            const moodMap = { 1: '😞', 2: '😒', 3: '😐', 4: '😊', 5: '😄' };
            const currentTheme = theme.getCurrentTheme();
            const color = currentTheme.primary;

            let html = '<html><head><meta charset="utf-8"><style>';
            html += `body{font-family:PingFang SC,Microsoft YaHei,sans-serif;max-width:700px;margin:0 auto;padding:40px 30px;color:#333;background:#fff;}`;
            html += `h1{text-align:center;color:${color};font-size:28px;margin-bottom:4px;}`;
            html += `.subtitle{text-align:center;color:#999;font-size:13px;margin-bottom:30px;}`;
            html += `.divider{border:none;border-top:2px solid ${color};margin:20px 0 30px;opacity:0.3;}`;
            html += `.entry{margin-bottom:24px;padding:20px 24px;border-left:4px solid ${color};background:#fafafa;border-radius:0 12px 12px 0;}`;
            html += `.entry-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;}`;
            html += `.date{color:#666;font-size:13px;}`;
            html += `.mood{font-size:20px;}`;
            html += `.content{font-size:15px;line-height:1.9;white-space:pre-wrap;color:#444;}`;
            html += `.footer{text-align:center;color:#ccc;font-size:12px;margin-top:40px;padding-top:20px;border-top:1px solid #eee;}`;
            html += '</style></head><body>';
            html += `<h1>✨ 心羽日记</h1>`;
            html += `<p class="subtitle">Soul Journal · ${currentTheme.name}</p>`;

            const rangeText = this.data.exportStartDate && this.data.exportEndDate
                ? `导出时间段：${this.data.exportStartDate} 至 ${this.data.exportEndDate}，共 ${entries.length} 篇`
                : `全部日记，共 ${entries.length} 篇`;
            html += `<p class="subtitle">${rangeText}</p>`;
            html += '<hr class="divider">';

            entries.forEach(entry => {
                html += '<div class="entry">';
                html += '<div class="entry-header">';
                html += `<span class="date">📅 ${entry.date} ${entry.time || ''} ${entry.weekday || ''}</span>`;
                html += `<span class="mood">${moodMap[entry.mood] || '😐'}</span>`;
                html += '</div>';
                html += `<div class="content">${entry.content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')}</div>`;
                html += '</div>';
            });

            html += `<div class="footer">由心羽日记 Soul Journal 导出</div>`;
            html += '</body></html>';

            const fs = wx.getFileSystemManager();
            const filePath = `${wx.env.USER_DATA_PATH}/soul_journal_export.doc`;
            fs.writeFile({
                filePath,
                data: html,
                encoding: 'utf8',
                success: () => {
                    wx.shareFileMessage({
                        filePath,
                        fileName: 'soul_journal_export.doc',
                        fail: () => {
                            // 分享失败时尝试打开文件
                            wx.openDocument({
                                filePath,
                                showMenu: true,
                                fail: () => wx.showToast({ title: '导出失败', icon: 'error' })
                            });
                        }
                    });
                },
                fail: () => {
                    wx.showToast({ title: '导出失败', icon: 'error' });
                }
            });
        },

        // 跳转帮助页
        onGoHelp() {
            wx.navigateTo({
                url: '/pages/help/index'
            });
        },

        /**
         * 纯 Canvas 绘制心情波动面积图
         */
        _drawChart() {
            const data = this.data.moodData;
            if (!data || data.length === 0) return;

            // 组件内获取 canvas 需要用 this.createSelectorQuery()
            const query = this.createSelectorQuery();
            query.select('#moodChart')
                .fields({ node: true, size: true })
                .exec((res) => {
                    if (!res[0] || !res[0].node) return;

                    const canvas = res[0].node;
                    const ctx = canvas.getContext('2d');
                    const dpr = wx.getWindowInfo().pixelRatio;
                    // 如果 res[0].width 为0，说明组件可能被 hidden，可以延迟或者放弃本次绘制
                    if (res[0].width === 0) return;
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
                    ctx.strokeStyle = currentTheme.primary || '#FF8CB3';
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
        }
    }
});
