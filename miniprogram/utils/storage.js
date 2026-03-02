/**
 * 心语日记 — 本地存储服务
 * 封装 wx.setStorageSync / wx.getStorageSync 实现日记 CRUD
 */

const ENTRIES_KEY = 'soul_journal_entries';

/**
 * 生成唯一 ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

/**
 * 获取全部日记列表（按日期倒序）
 */
function getEntries() {
    try {
        const data = wx.getStorageSync(ENTRIES_KEY);
        const entries = data ? JSON.parse(data) : [];
        return entries.sort((a, b) => {
            const timeA = a.createdAt ? new Date(a.createdAt).getTime() : new Date(a.date).getTime();
            const timeB = b.createdAt ? new Date(b.createdAt).getTime() : new Date(b.date).getTime();
            return timeB - timeA;
        });
    } catch (e) {
        console.error('读取日记失败:', e);
        return [];
    }
}

/**
 * 根据 ID 获取单条日记
 */
function getEntryById(id) {
    const entries = getEntries();
    return entries.find(entry => entry.id === id) || null;
}

/**
 * 获取指定日期的日记列表
 * @param {string} dateStr - 格式 'YYYY-MM-DD'
 */
function getEntriesByDate(dateStr) {
    const entries = getEntries();
    return entries.filter(entry => entry.date === dateStr);
}

/**
 * 获取指定月份中有日记的日期集合
 * @param {number} year
 * @param {number} month - 1-12
 * @returns {Set<string>} 日期字符串集合
 */
function getEntryDatesInMonth(year, month) {
    const entries = getEntries();
    const prefix = `${year}-${String(month).padStart(2, '0')}`;
    const dates = new Set();
    entries.forEach(entry => {
        if (entry.date.startsWith(prefix)) {
            dates.add(entry.date);
        }
    });
    return dates;
}

/**
 * 新增日记
 * @param {Object} entry - { title, content, mood, imagePath? }
 * @returns {Object} 完整的日记对象
 */
function addEntry(entry) {
    const entries = getEntries();
    const now = new Date();
    const newEntry = {
        id: generateId(),
        date: formatDateStr(now),
        time: String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'),
        weekday: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()],
        title: entry.title,
        content: entry.content,
        mood: entry.mood || 3,
        imagePath: entry.imagePath || '',
        fontSize: entry.fontSize || 32,
        fontColor: entry.fontColor || '#333333',
        fontFamily: entry.fontFamily || 'default',
        paper: entry.paper || 'default',
        createdAt: now.toISOString(),
    };
    entries.push(newEntry);
    _saveEntries(entries);
    return newEntry;
}

/**
 * 更新日记
 */
function updateEntry(id, data) {
    const entries = getEntries();
    const index = entries.findIndex(entry => entry.id === id);
    if (index === -1) return null;
    entries[index] = { ...entries[index], ...data, updatedAt: new Date().toISOString() };
    _saveEntries(entries);
    return entries[index];
}

/**
 * 放飞（逻辑删除）日记
 */
function flyEntry(id) {
    return updateEntry(id, { isFlown: true });
}

/**
 * 物理删除日记
 */
function deleteEntry(id) {
    const entries = getEntries();
    const filtered = entries.filter(entry => entry.id !== id);
    if (filtered.length === entries.length) return false;
    _saveEntries(filtered);
    return true;
}

/**
 * 获取统计数据
 */
function getStats() {
    const entries = getEntries();

    // 总日记数
    const totalEntries = entries.length;

    // 连续天数
    const streak = _calculateStreak(entries);

    // 最常使用的词
    const mostUsedWord = _findMostUsedWord(entries);

    // 最近 7 天心情数据
    const moodData = _getRecentMoodData(entries, 7);

    return { totalEntries, streak, mostUsedWord, moodData };
}

/**
 * 计算连续打卡天数
 */
function _calculateStreak(entries) {
    if (entries.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 收集所有不重复日期
    const dateSet = new Set(entries.map(e => e.date));
    const sortedDates = Array.from(dateSet).sort().reverse();

    // 从今天或最近的日期开始计算
    const todayStr = formatDateStr(today);
    let streak = 0;
    let checkDate = new Date(today);

    // 如果今天没有日记，检查昨天
    if (!dateSet.has(todayStr)) {
        checkDate.setDate(checkDate.getDate() - 1);
        if (!dateSet.has(formatDateStr(checkDate))) {
            return 0;
        }
    }

    while (dateSet.has(formatDateStr(checkDate))) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
    }

    return streak;
}

/**
 * 统计最常使用的词（简单中文分词）
 */
function _findMostUsedWord(entries) {
    if (entries.length === 0) return '—';

    const allText = entries.map(e => e.content).join('');
    // 简单提取 2-4 字的中文词组
    const words = {};
    for (let len = 2; len <= 4; len++) {
        for (let i = 0; i <= allText.length - len; i++) {
            const word = allText.substr(i, len);
            if (/^[\u4e00-\u9fa5]+$/.test(word)) {
                words[word] = (words[word] || 0) + 1;
            }
        }
    }

    let maxWord = '—';
    let maxCount = 0;
    Object.keys(words).forEach(word => {
        if (words[word] > maxCount) {
            maxCount = words[word];
            maxWord = word;
        }
    });
    return maxWord;
}

/**
 * 获取最近 N 天的心情数据
 */
function _getRecentMoodData(entries, days) {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const result = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = formatDateStr(d);
        const dayEntries = entries.filter(e => e.date === dateStr);
        const avgMood = dayEntries.length > 0
            ? dayEntries.reduce((sum, e) => sum + e.mood, 0) / dayEntries.length
            : 0;
        result.push({
            day: weekdays[d.getDay()],
            date: dateStr,
            value: Math.round(avgMood * 10) / 10,
        });
    }

    return result;
}

/**
 * 格式化日期为 'YYYY-MM-DD' 字符串
 */
function formatDateStr(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * 内部方法：保存日记列表
 */
function _saveEntries(entries) {
    try {
        wx.setStorageSync(ENTRIES_KEY, JSON.stringify(entries));
    } catch (e) {
        console.error('保存日记失败:', e);
        wx.showToast({ title: '保存失败', icon: 'error' });
    }
}

module.exports = {
    getEntries,
    getEntryById,
    getEntriesByDate,
    getEntryDatesInMonth,
    addEntry,
    updateEntry,
    flyEntry,
    deleteEntry,
    getStats,
    formatDateStr,
};
