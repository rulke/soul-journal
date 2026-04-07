const storage = require('../../utils/storage');
const dateUtil = require('../../utils/date');
const theme = require('../../utils/theme');

// 提取当前实时的全局状态至文件顶级执行时赋予，使得加载那一刻零延时涂层
const initialThemeStyle = theme.getThemeStyleString();
const initialThemeColor = theme.getCurrentTheme().primary;

Component({
    options: {
        addGlobalClass: true
    },

    data: {
        statusBarHeight: 0,
        currentYear: 0,
        currentMonth: 0,
        monthTitle: '',
        weekdays: [],
        calendarDays: [],
        selectedDate: '',
        selectedEntries: [],
        entryDates: [],
        today: '',
        themeStyle: initialThemeStyle,
        themeColor: initialThemeColor
    },

    lifetimes: {
        attached() {
            const app = getApp();
            this.setData({ statusBarHeight: app.globalData.statusBarHeight });
            this._initDate();

            // 首屏无缝预渲染，防跳帧闪烁
            theme.applyTheme(this);
            this._refreshCalendar();
        }
    },

    methods: {
        onPageShow() {
            theme.applyTheme(this);
            this._refreshCalendar();
        },

        _initDate() {
            const now = new Date();
            const today = dateUtil.getToday();
            this.setData({
                currentYear: now.getFullYear(),
                currentMonth: now.getMonth() + 1,
                weekdays: dateUtil.getWeekdayHeaders(),
                selectedDate: today,
                today,
            });
        },

        prevMonth() {
            const { year, month } = dateUtil.addMonths(this.data.currentYear, this.data.currentMonth, -1);
            this.setData({ currentYear: year, currentMonth: month });
            this._refreshCalendar();
        },

        nextMonth() {
            const { year, month } = dateUtil.addMonths(this.data.currentYear, this.data.currentMonth, 1);
            this.setData({ currentYear: year, currentMonth: month });
            this._refreshCalendar();
        },

        onSelectDate(e) {
            const date = e.currentTarget.dataset.date;
            const isCurrentMonth = e.currentTarget.dataset.current;
            if (!isCurrentMonth) return;

            const entries = storage.getEntriesByDate(date);

            const newCalendarDays = this.data.calendarDays.map(day => ({
                ...day,
                isSelected: day.date === date
            }));

            this.setData({
                selectedDate: date,
                selectedEntries: entries,
                calendarDays: newCalendarDays,
            });
        },

        onTouchStart(e) {
            this.touchStartX = e.changedTouches[0].clientX;
        },

        onTouchEnd(e) {
            if (this.touchStartX == null) return;
            const touchEndX = e.changedTouches[0].clientX;
            const diff = touchEndX - this.touchStartX;

            if (diff > 50) {
                this.prevMonth();
            } else if (diff < -50) {
                this.nextMonth();
            }
            this.touchStartX = null;
        },

        onMonthChange(e) {
            const parts = e.detail.value.split('-');
            this.setData({
                currentYear: parseInt(parts[0], 10),
                currentMonth: parseInt(parts[1], 10),
            });
            this._refreshCalendar();
        },

        _refreshCalendar() {
            const { currentYear, currentMonth } = this.data;

            // 获取月历网格
            const calendarDays = dateUtil.getMonthDays(currentYear, currentMonth);

            // 获取本月有日记的日期
            const entryDates = Array.from(storage.getEntryDatesInMonth(currentYear, currentMonth));

            // 标记各日期状态
            const enrichedDays = calendarDays.map(day => ({
                ...day,
                hasEntry: entryDates.includes(day.date),
                isSelected: day.date === this.data.selectedDate,
                isToday: day.date === this.data.today,
            }));

            // 检查选中日期的日记
            const entries = storage.getEntriesByDate(this.data.selectedDate);

            this.setData({
                monthTitle: dateUtil.formatMonthCN(currentYear, currentMonth),
                calendarDays: enrichedDays,
                entryDates,
                selectedEntries: entries,
            });
        },

        onViewEntry(e) {
            const id = e.currentTarget.dataset.id;
            wx.navigateTo({ url: `/pages/detail/index?id=${id}` });
        },

        onDeleteEntry(e) {
            const id = e.currentTarget.dataset.id;
            wx.showModal({
                title: '放飞日记',
                content: '确定要将这篇日记随风放飞吗？',
                confirmText: '放飞',
                confirmColor: this.data.themeColor || '#FF8CB3',
                success: (res) => {
                    if (res.confirm) {
                        if (storage.flyEntry(id)) {
                            wx.showToast({ title: '已放飞', icon: 'success' });
                            this._refreshCalendar();
                        }
                    }
                }
            });
        },

        // 卡片左滑手势
        onCardSwipeStart(e) {
            this._touchStartX = e.changedTouches[0].clientX;
            this._touchStartY = e.changedTouches[0].clientY;
        },

        onCardSwipeMove(e) {
            const dx = e.changedTouches[0].clientX - this._touchStartX;
            const dy = e.changedTouches[0].clientY - this._touchStartY;
            if (Math.abs(dx) < Math.abs(dy)) return;
            const index = e.currentTarget.dataset.index;
            const swipeX = Math.max(Math.min(dx, 0), -80);
            const key = `selectedEntries[${index}].swipeX`;
            this.setData({ [key]: swipeX });
        },

        onCardSwipeEnd(e) {
            const index = e.currentTarget.dataset.index;
            const dx = e.changedTouches[0].clientX - this._touchStartX;
            const key = `selectedEntries[${index}].swipeX`;
            this.setData({ [key]: dx < -40 ? -80 : 0 });
        },

        onHardDelete(e) {
            const id = e.currentTarget.dataset.id;
            wx.showModal({
                title: '彻底删除',
                content: '此操作不可恢复，确定要永久删除这篇日记吗？',
                confirmText: '删除',
                confirmColor: '#FF4757',
                success: (res) => {
                    if (res.confirm) {
                        if (storage.deleteEntry(id)) {
                            wx.showToast({ title: '已删除', icon: 'success' });
                            this._refreshCalendar();
                        }
                    }
                }
            });
        }
    }
});
