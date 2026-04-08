/**
 * 心羽日记 — 日期工具函数
 * 轻量替代 date-fns，减少包体积
 */

const WEEKDAY_HEADERS = ['日', '一', '二', '三', '四', '五', '六'];

/**
 * 获取星期标题数组
 */
function getWeekdayHeaders() {
    return WEEKDAY_HEADERS;
}

/**
 * 获取月历网格数据
 * 返回一个 6×7 的二维数组，包含上月补位、当月和下月补位
 * @param {number} year
 * @param {number} month - 1-12
 * @returns {Array<{year, month, day, date, isCurrentMonth}>}
 */
function getMonthDays(year, month) {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const daysInMonth = lastDay.getDate();
    const startWeekday = firstDay.getDay(); // 0=周日

    const result = [];

    // 上月补位
    const prevLastDay = new Date(year, month - 1, 0).getDate();
    for (let i = startWeekday - 1; i >= 0; i--) {
        const d = prevLastDay - i;
        const m = month - 1 <= 0 ? 12 : month - 1;
        const y = month - 1 <= 0 ? year - 1 : year;
        result.push({
            year: y, month: m, day: d,
            date: formatDate(y, m, d),
            isCurrentMonth: false,
        });
    }

    // 当月
    for (let d = 1; d <= daysInMonth; d++) {
        result.push({
            year, month, day: d,
            date: formatDate(year, month, d),
            isCurrentMonth: true,
        });
    }

    // 下月补位（补满 6 行 = 42 格，或至少补满最后一行）
    const totalCells = Math.ceil(result.length / 7) * 7;
    const remaining = totalCells - result.length;
    const nextMonth = month + 1 > 12 ? 1 : month + 1;
    const nextYear = month + 1 > 12 ? year + 1 : year;
    for (let d = 1; d <= remaining; d++) {
        result.push({
            year: nextYear, month: nextMonth, day: d,
            date: formatDate(nextYear, nextMonth, d),
            isCurrentMonth: false,
        });
    }

    return result;
}

/**
 * 格式化为 'YYYY-MM-DD'
 */
function formatDate(year, month, day) {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * 格式化为中文显示 'YYYY年MM月'
 */
function formatMonthCN(year, month) {
    return `${year}年${String(month).padStart(2, '0')}月`;
}

/**
 * 格式化为中文完整日期 'YYYY年MM月DD日'
 */
function formatFullDateCN(dateStr) {
    const d = new Date(dateStr);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}年${month}月${day}日`;
}

/**
 * 判断两个日期字符串是否是同一天
 */
function isSameDay(dateStr1, dateStr2) {
    return dateStr1 === dateStr2;
}

/**
 * 月份增减
 * @param {number} year
 * @param {number} month - 1-12
 * @param {number} offset - 正数前进，负数后退
 * @returns {{year, month}}
 */
function addMonths(year, month, offset) {
    let m = month + offset;
    let y = year;
    while (m > 12) { m -= 12; y++; }
    while (m < 1) { m += 12; y--; }
    return { year: y, month: m };
}

/**
 * 获取今天的日期字符串
 */
function getToday() {
    const d = new Date();
    return formatDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

module.exports = {
    getWeekdayHeaders,
    getMonthDays,
    formatDate,
    formatMonthCN,
    formatFullDateCN,
    isSameDay,
    addMonths,
    getToday,
};
