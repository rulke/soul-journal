const storage = require('../../utils/storage');
const dateUtil = require('../../utils/date');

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
        const now = new Date();
        const today = dateUtil.getToday();

        this.setData({
            statusBarHeight: app.globalData.statusBarHeight,
            currentYear: now.getFullYear(),
            currentMonth: now.getMonth() + 1,
            weekdays: dateUtil.getWeekdayHeaders(),
            selectedDate: today,
            today,
        });

        this._refreshCalendar();
    },

    onShow() {
        // 刷新数据（可能新增了日记）
        this._refreshCalendar();

        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            this.getTabBar().setData({ selected: 1 });
        }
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
        this.setData({
            selectedDate: date,
            selectedEntry: entries.length > 0 ? entries[0] : null,
        });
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
});
