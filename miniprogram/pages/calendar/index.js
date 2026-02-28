const storage = require('../../utils/storage');
const dateUtil = require('../../utils/date');
const theme = require('../../utils/theme');

Page({
    data: {
        statusBarHeight: 0,
        currentYear: 0,
        currentMonth: 0,
        monthTitle: '',
        weekdays: [],
        calendarDays: [],
        selectedDate: '',
        selectedEntry: null,
        entryDates: [],
        today: '',
    },

    onLoad() {
        const app = getApp();
        this.setData({ statusBarHeight: app.globalData.statusBarHeight });
        this._initDate();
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

    onShow() {
        theme.applyTheme(this);
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 1 });
            this.getTabBar().applyTheme();
        }
        this._refreshCalendar();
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
            selectedEntry: entries.length > 0 ? entries[0] : null,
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
            selectedEntry: entries.length > 0 ? entries[0] : null,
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
});
